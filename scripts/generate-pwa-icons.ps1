# Generates the PWA icons for Jena Suite from the production brand mark
# (teal tile #0e8a83 + white lucide-style plus, as in AppShell BrandMark).
# Run from the repo root:
#   & .\scripts\generate-pwa-icons.ps1
Add-Type -AssemblyName System.Drawing

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $root "public\icons"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$brand = [System.Drawing.ColorTranslator]::FromHtml("#0e8a83")  # --slate on main (BrandMark tile)

function New-RoundedPath([single]$x, [single]$y, [single]$w, [single]$h, [single]$r) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = [single]($r * 2)
  if ($d -gt $w) { $d = [single]$w }
  if ($d -gt $h) { $d = [single]$h }
  $path.AddArc($x, $y, $d, $d, 180, 90)
  $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function New-Icon([int]$size, [string]$path, [single]$radiusRatio, [single]$plusSpanRatio, [single]$strokeRatio) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $g.Clear([System.Drawing.Color]::Transparent)

  $tile = [single]$size
  $radius = [single]($tile * $radiusRatio)
  $brush = New-Object System.Drawing.SolidBrush($brand)
  if ($radius -lt 0.5) {
    $g.FillRectangle($brush, 0, 0, $size, $size)
  } else {
    $tilePath = New-RoundedPath 0 0 $tile $tile $radius
    $g.FillPath($brush, $tilePath)
    $tilePath.Dispose()
  }
  $brush.Dispose()

  # White plus, stroke-based with round caps like the lucide "Plus" in BrandMark.
  # plusSpanRatio is the visible end-to-end arm length; round caps add half a stroke per side.
  $t = [single]($tile * $strokeRatio)
  $span = [single]($tile * $plusSpanRatio)
  $line = [single]([Math]::Max($span - $t, 0))
  $cx = [single]($size / 2)
  $cy = [single]($size / 2)
  $pen = New-Object System.Drawing.Pen([System.Drawing.Color]::White, $t)
  $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $g.DrawLine($pen, [single]($cx - $line / 2), $cy, [single]($cx + $line / 2), $cy)
  $g.DrawLine($pen, $cx, [single]($cy - $line / 2), $cx, [single]($cy + $line / 2))
  $pen.Dispose()

  $g.Dispose()
  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  Write-Host ("wrote {0} ({1}x{1})" -f $path, $size)
}

# "any" icons: rounded tile with transparent corners.
New-Icon 192 (Join-Path $outDir "icon-192.png") 0.23 0.38 0.066
New-Icon 512 (Join-Path $outDir "icon-512.png") 0.23 0.38 0.066
New-Icon 32  (Join-Path $outDir "favicon-32.png") 0.23 0.38 0.066

# Maskable icon: full-bleed square, smaller plus kept inside the 80% safe zone.
New-Icon 512 (Join-Path $outDir "icon-maskable-512.png") 0 0.34 0.060

# iOS home screen icon: full-bleed square (iOS applies its own mask).
New-Icon 180 (Join-Path $outDir "apple-touch-icon.png") 0 0.40 0.066
