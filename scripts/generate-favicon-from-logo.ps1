param(
  [Parameter(Mandatory = $true)]
  [string] $Source
)

Add-Type -AssemblyName System.Drawing

$siteRoot = Resolve-Path (Join-Path $PSScriptRoot '..\static_site')
$sourcePath = Resolve-Path $Source
$sourceImage = [System.Drawing.Bitmap]::FromFile($sourcePath)

$bounds = [System.Drawing.Rectangle]::Empty
for ($y = 0; $y -lt $sourceImage.Height; $y++) {
  for ($x = 0; $x -lt $sourceImage.Width; $x++) {
    $pixel = $sourceImage.GetPixel($x, $y)
    $isWhite = $pixel.R -gt 245 -and $pixel.G -gt 245 -and $pixel.B -gt 245
    $isTransparent = $pixel.A -lt 10
    if (-not $isWhite -and -not $isTransparent) {
      if ($bounds.IsEmpty) {
        $bounds = New-Object System.Drawing.Rectangle $x, $y, 1, 1
      } else {
        $bounds = [System.Drawing.Rectangle]::Union($bounds, (New-Object System.Drawing.Rectangle $x, $y, 1, 1))
      }
    }
  }
}

if ($bounds.IsEmpty) {
  throw 'Logo image does not contain visible pixels.'
}

# The full logo is too wide for a favicon. Use the recognizable left mark
# and avoid cropped fragments of the wordmark.
$markRight = [Math]::Min($sourceImage.Width, [int]($bounds.Left + 176))
$markBounds = New-Object System.Drawing.Rectangle $bounds.Left, $bounds.Top, ($markRight - $bounds.Left), $bounds.Height

$size = 180
$padding = 14
$bitmap = New-Object System.Drawing.Bitmap $size, $size
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$graphics.Clear([System.Drawing.Color]::Transparent)

$scale = [Math]::Min(($size - $padding * 2) / $markBounds.Width, ($size - $padding * 2) / $markBounds.Height)
$drawWidth = [int]($markBounds.Width * $scale)
$drawHeight = [int]($markBounds.Height * $scale)
$drawX = [int](($size - $drawWidth) / 2)
$drawY = [int](($size - $drawHeight) / 2)

$temp = New-Object System.Drawing.Bitmap $drawWidth, $drawHeight
$tempGraphics = [System.Drawing.Graphics]::FromImage($temp)
$tempGraphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$tempGraphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$tempGraphics.DrawImage($sourceImage, (New-Object System.Drawing.Rectangle 0, 0, $drawWidth, $drawHeight), $markBounds, [System.Drawing.GraphicsUnit]::Pixel)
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

$pngPath = Join-Path $siteRoot 'apple-touch-icon.png'
$icoPath = Join-Path $siteRoot 'favicon.ico'
$bitmap.Save($pngPath, [System.Drawing.Imaging.ImageFormat]::Png)

$memory = New-Object System.IO.MemoryStream
$bitmap.Save($memory, [System.Drawing.Imaging.ImageFormat]::Png)
$pngBytes = $memory.ToArray()
$memory.Dispose()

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
[System.IO.File]::WriteAllBytes($icoPath, $icoBytes)

$svg = @'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="8" fill="transparent"/>
  <path d="M12 7h40v7H38v43h-7V14H12z" fill="#b51212"/>
  <path d="M17 15c0-7 5-11 11-11 7 0 12 5 12 12 0 4-2 7-5 9 7 3 11 9 11 17v15H30V38h-9v19H8V34c0-6 3-11 9-14-1-1-1-3 0-5z" fill="#b51212"/>
</svg>
'@
[System.IO.File]::WriteAllText((Join-Path $siteRoot 'favicon.svg'), $svg.Trim(), [System.Text.Encoding]::UTF8)

$graphics.Dispose()
$bitmap.Dispose()
$temp.Dispose()
$sourceImage.Dispose()

Write-Host "Generated red favicon files from $sourcePath"
