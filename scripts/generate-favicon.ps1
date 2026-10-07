Add-Type -AssemblyName System.Drawing

$siteRoot = Resolve-Path (Join-Path $PSScriptRoot '..\static_site')
$pngPath = Join-Path $siteRoot 'apple-touch-icon.png'
$icoPath = Join-Path $siteRoot 'favicon.ico'

$size = 180
$bitmap = New-Object System.Drawing.Bitmap $size, $size
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.Clear([System.Drawing.Color]::FromArgb(248, 245, 240))

$red = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(181, 18, 18))
$cream = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(248, 245, 240))

$graphics.FillRectangle($red, 35, 32, 110, 22)
$graphics.FillRectangle($red, 35, 126, 110, 22)
$graphics.FillRectangle($red, 50, 32, 28, 116)
$graphics.FillRectangle($red, 102, 32, 28, 116)
$graphics.FillRectangle($cream, 78, 54, 24, 72)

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
$entry[2] = 0
$entry[3] = 0
$entry[4] = 1
$entry[6] = 32
$lengthBytes = [BitConverter]::GetBytes([UInt32]$pngBytes.Length)
$offsetBytes = [BitConverter]::GetBytes([UInt32]22)
[Array]::Copy($lengthBytes, 0, $entry, 8, 4)
[Array]::Copy($offsetBytes, 0, $entry, 12, 4)

$icoBytes = New-Object byte[] (22 + $pngBytes.Length)
[Array]::Copy($header, 0, $icoBytes, 0, 6)
[Array]::Copy($entry, 0, $icoBytes, 6, 16)
[Array]::Copy($pngBytes, 0, $icoBytes, 22, $pngBytes.Length)
[System.IO.File]::WriteAllBytes($icoPath, $icoBytes)

Write-Host "Generated favicon.ico and apple-touch-icon.png"
