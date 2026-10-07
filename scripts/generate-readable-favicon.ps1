Add-Type -AssemblyName System.Drawing

$siteRoot = Resolve-Path (Join-Path $PSScriptRoot '..\static_site')
$pngPath = Join-Path $siteRoot 'apple-touch-icon.png'
$icoPath = Join-Path $siteRoot 'favicon.ico'
$svgPath = Join-Path $siteRoot 'favicon.svg'

$size = 180
$bitmap = New-Object System.Drawing.Bitmap $size, $size
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.Clear([System.Drawing.Color]::FromArgb(248, 245, 240))

$red = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(181, 18, 18))

# A simplified version of the firm's "П" mark. It stays legible at 16-32 px.
$graphics.FillRectangle($red, 30, 32, 120, 24)
$graphics.FillRectangle($red, 30, 32, 26, 116)
$graphics.FillRectangle($red, 124, 32, 26, 116)
$graphics.FillRectangle($red, 20, 136, 46, 18)
$graphics.FillRectangle($red, 114, 136, 46, 18)

$bitmap.Save($pngPath, [System.Drawing.Imaging.ImageFormat]::Png)

$memory = New-Object System.IO.MemoryStream
$bitmap.Save($memory, [System.Drawing.Imaging.ImageFormat]::Png)
$pngBytes = $memory.ToArray()
$memory.Dispose()
$graphics.Dispose()
$bitmap.Dispose()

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
  <rect width="64" height="64" rx="8" fill="#f8f5f0"/>
  <path fill="#b51212" d="M11 11h42v9h-8v33h8v7H36V20h-8v40H11v-7h8V20h-8z"/>
</svg>
'@
[System.IO.File]::WriteAllText($svgPath, $svg.Trim(), [System.Text.Encoding]::UTF8)

Write-Host "Generated readable favicon files"
