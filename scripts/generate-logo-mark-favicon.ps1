param(
  [Parameter(Mandatory = $true)]
  [string] $Source
)

Add-Type -AssemblyName System.Drawing

$siteRoot = Resolve-Path (Join-Path $PSScriptRoot '..\static_site')
$sourcePath = Resolve-Path $Source
$sourceImage = [System.Drawing.Bitmap]::FromFile($sourcePath)

# Crop the actual logo mark from the provided logo: the figure and the "П" symbol,
# not the long wordmark text, which is unreadable in a browser tab.
$crop = New-Object System.Drawing.Rectangle 0, 0, ([Math]::Min(184, $sourceImage.Width)), $sourceImage.Height

$size = 180
$padding = 8
$bitmap = New-Object System.Drawing.Bitmap $size, $size
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$graphics.Clear([System.Drawing.Color]::FromArgb(248, 245, 240))

$scale = [Math]::Min(($size - $padding * 2) / $crop.Width, ($size - $padding * 2) / $crop.Height)
$drawWidth = [int]($crop.Width * $scale)
$drawHeight = [int]($crop.Height * $scale)
$drawX = [int](($size - $drawWidth) / 2)
$drawY = [int](($size - $drawHeight) / 2)

$temp = New-Object System.Drawing.Bitmap $drawWidth, $drawHeight
$tempGraphics = [System.Drawing.Graphics]::FromImage($temp)
$tempGraphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$tempGraphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$tempGraphics.DrawImage($sourceImage, (New-Object System.Drawing.Rectangle 0, 0, $drawWidth, $drawHeight), $crop, [System.Drawing.GraphicsUnit]::Pixel)
$tempGraphics.Dispose()

$red = [System.Drawing.Color]::FromArgb(181, 18, 18)
for ($y = 0; $y -lt $temp.Height; $y++) {
  for ($x = 0; $x -lt $temp.Width; $x++) {
    $pixel = $temp.GetPixel($x, $y)
    $isWhite = $pixel.R -gt 245 -and $pixel.G -gt 245 -and $pixel.B -gt 245
    $isTransparent = $pixel.A -lt 10
    if ($isWhite -or $isTransparent) {
      $temp.SetPixel($x, $y, [System.Drawing.Color]::Transparent)
    } else {
      $temp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($pixel.A, $red.R, $red.G, $red.B))
    }
  }
}

$graphics.DrawImage($temp, $drawX, $drawY, $drawWidth, $drawHeight)

$pngNames = @(
  'apple-touch-icon.png',
  'apple-touch-icon-v2.png',
  'apple-touch-icon-v3.png',
  'apple-touch-icon-readable-1.png'
)
$icoNames = @(
  'favicon.ico',
  'favicon-v2.ico',
  'favicon-v3.ico',
  'favicon-readable-1.ico'
)

foreach ($name in $pngNames) {
  $bitmap.Save((Join-Path $siteRoot $name), [System.Drawing.Imaging.ImageFormat]::Png)
}

$faviconSize = 120
$faviconBitmap = New-Object System.Drawing.Bitmap $faviconSize, $faviconSize
$faviconGraphics = [System.Drawing.Graphics]::FromImage($faviconBitmap)
$faviconGraphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$faviconGraphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$faviconGraphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$faviconGraphics.DrawImage($bitmap, 0, 0, $faviconSize, $faviconSize)

$favicon120Path = Join-Path $siteRoot 'favicon-120.png'
$faviconPngPath = Join-Path $siteRoot 'favicon.png'
$faviconBitmap.Save($favicon120Path, [System.Drawing.Imaging.ImageFormat]::Png)
$faviconBitmap.Save($faviconPngPath, [System.Drawing.Imaging.ImageFormat]::Png)
$favicon120Bytes = [System.IO.File]::ReadAllBytes($favicon120Path)
$favicon120Base64 = [Convert]::ToBase64String($favicon120Bytes)
$faviconSvg = @"
<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
  <image href="data:image/png;base64,$favicon120Base64" width="120" height="120"/>
</svg>
"@
[System.IO.File]::WriteAllText((Join-Path $siteRoot 'favicon.svg'), $faviconSvg, [System.Text.Encoding]::UTF8)

$memory = New-Object System.IO.MemoryStream
$bitmap.Save($memory, [System.Drawing.Imaging.ImageFormat]::Png)
$pngBytes = $memory.ToArray()
$memory.Dispose()

foreach ($name in $icoNames) {
  $header = New-Object byte[] 6
  $header[2] = 1
  $header[4] = 1
  $entry = New-Object byte[] 16
  $entry[0] = 180
  $entry[1] = 180
  $entry[4] = 1
  $entry[6] = 32
  [Array]::Copy([BitConverter]::GetBytes([UInt32]$pngBytes.Length), 0, $entry, 8, 4)
  [Array]::Copy([BitConverter]::GetBytes([UInt32]22), 0, $entry, 12, 4)
  $icoBytes = New-Object byte[] (22 + $pngBytes.Length)
  [Array]::Copy($header, 0, $icoBytes, 0, 6)
  [Array]::Copy($entry, 0, $icoBytes, 6, 16)
  [Array]::Copy($pngBytes, 0, $icoBytes, 22, $pngBytes.Length)
  [System.IO.File]::WriteAllBytes((Join-Path $siteRoot $name), $icoBytes)
}

$graphics.Dispose()
$bitmap.Dispose()
$faviconGraphics.Dispose()
$faviconBitmap.Dispose()
$temp.Dispose()
$sourceImage.Dispose()

Write-Host "Generated logo mark favicon v3"
