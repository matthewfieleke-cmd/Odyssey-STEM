<#
.SYNOPSIS
  Builds a Microsoft Store-ready Odyssey.msixbundle directly using the official Windows 10/11 SDK
  (makepri.exe + makeappx.exe) without relying on PWABuilder's external Azure container.

.DESCRIPTION
  Produces a Hosted Web App (uap10:HostId="PWA") package backed by Microsoft Edge Stable
  (Microsoft.MicrosoftEdge.Stable), matching PWABuilder's modern MSIX output.
  Microsoft Partner Center automatically signs uploaded .msixbundle files upon submission.
#>

$ErrorActionPreference = "Stop"

$repoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$outDir = Join-Path $PSScriptRoot "output"
$pkgDir = Join-Path $PSScriptRoot "pkg-staging"
$bundleInDir = Join-Path $PSScriptRoot "bundle-staging"
$imagesDir = Join-Path $pkgDir "Images"
$sourceIcon = Join-Path $repoRoot "public\pwa-512x512.png"

if (-not (Test-Path $sourceIcon)) {
  throw "Source icon not found at $sourceIcon"
}

foreach ($dir in @($outDir, $pkgDir, $bundleInDir)) {
  if (Test-Path $dir) { Remove-Item $dir -Recurse -Force }
  New-Item -ItemType Directory -Path $dir -Force | Out-Null
}
New-Item -ItemType Directory -Path $imagesDir -Force | Out-Null

# 1. Generate tested AppxManifest.xml using shared Node helper
$manifestPath = Join-Path $pkgDir "AppxManifest.xml"
& node (Join-Path $PSScriptRoot "build-msix.mjs") --emit-manifest $manifestPath
if ($LASTEXITCODE -ne 0) {
  throw "Failed to generate AppxManifest.xml via build-msix.mjs (exit $LASTEXITCODE)."
}

# 2. Render all required Windows 10/11 PNG visual assets from public/pwa-512x512.png
Add-Type -AssemblyName System.Drawing

function New-PaddedIcon {
  param(
    [string]$SourcePath,
    [string]$DestPath,
    [int]$Width,
    [int]$Height,
    [double]$ScaleRatio = 0.86,
    [string]$BackgroundHex = "#F4ECE0"
  )
  $src = [System.Drawing.Image]::FromFile($SourcePath)
  try {
    $bmp = New-Object System.Drawing.Bitmap($Width, $Height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    try {
      $g = [System.Drawing.Graphics]::FromImage($bmp)
      try {
        $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality

        $bgColor = [System.Drawing.ColorTranslator]::FromHtml($BackgroundHex)
        $g.Clear($bgColor)

        $maxDim = [Math]::Min($Width, $Height) * $ScaleRatio
        $destW = [int][Math]::Round($maxDim)
        $destH = [int][Math]::Round($maxDim)
        $destX = [int][Math]::Round(($Width - $destW) / 2.0)
        $destY = [int][Math]::Round(($Height - $destH) / 2.0)

        $g.DrawImage($src, $destX, $destY, $destW, $destH)
      } finally {
        $g.Dispose()
      }
      $bmp.Save($DestPath, [System.Drawing.Imaging.ImageFormat]::Png)
    } finally {
      $bmp.Dispose()
    }
  } finally {
    $src.Dispose()
  }
}

Write-Host "Generating Windows 10/11 tile, logo, and splash PNG assets..."
$assets = @(
  @{ Name = "StoreLogo.png"; W = 50; H = 50; Ratio = 0.92 },
  @{ Name = "StoreLogo.scale-100.png"; W = 50; H = 50; Ratio = 0.92 },
  @{ Name = "StoreLogo.scale-125.png"; W = 63; H = 63; Ratio = 0.92 },
  @{ Name = "StoreLogo.scale-150.png"; W = 75; H = 75; Ratio = 0.92 },
  @{ Name = "StoreLogo.scale-200.png"; W = 100; H = 100; Ratio = 0.92 },
  @{ Name = "StoreLogo.scale-400.png"; W = 200; H = 200; Ratio = 0.92 },

  @{ Name = "Square44x44Logo.png"; W = 44; H = 44; Ratio = 0.92 },
  @{ Name = "Square44x44Logo.scale-100.png"; W = 44; H = 44; Ratio = 0.92 },
  @{ Name = "Square44x44Logo.scale-125.png"; W = 55; H = 55; Ratio = 0.92 },
  @{ Name = "Square44x44Logo.scale-150.png"; W = 66; H = 66; Ratio = 0.92 },
  @{ Name = "Square44x44Logo.scale-200.png"; W = 88; H = 88; Ratio = 0.92 },
  @{ Name = "Square44x44Logo.scale-400.png"; W = 176; H = 176; Ratio = 0.92 },
  @{ Name = "Square44x44Logo.targetsize-16.png"; W = 16; H = 16; Ratio = 0.96 },
  @{ Name = "Square44x44Logo.targetsize-24.png"; W = 24; H = 24; Ratio = 0.96 },
  @{ Name = "Square44x44Logo.targetsize-32.png"; W = 32; H = 32; Ratio = 0.96 },
  @{ Name = "Square44x44Logo.targetsize-48.png"; W = 48; H = 48; Ratio = 0.96 },
  @{ Name = "Square44x44Logo.targetsize-256.png"; W = 256; H = 256; Ratio = 0.94 },

  @{ Name = "SmallTile.png"; W = 71; H = 71; Ratio = 0.78 },
  @{ Name = "SmallTile.scale-100.png"; W = 71; H = 71; Ratio = 0.78 },
  @{ Name = "SmallTile.scale-200.png"; W = 142; H = 142; Ratio = 0.78 },
  @{ Name = "SmallTile.scale-400.png"; W = 284; H = 284; Ratio = 0.78 },

  @{ Name = "Square150x150Logo.png"; W = 150; H = 150; Ratio = 0.68 },
  @{ Name = "Square150x150Logo.scale-100.png"; W = 150; H = 150; Ratio = 0.68 },
  @{ Name = "Square150x150Logo.scale-200.png"; W = 300; H = 300; Ratio = 0.68 },
  @{ Name = "Square150x150Logo.scale-400.png"; W = 600; H = 600; Ratio = 0.68 },

  @{ Name = "LargeTile.png"; W = 310; H = 310; Ratio = 0.62 },
  @{ Name = "LargeTile.scale-100.png"; W = 310; H = 310; Ratio = 0.62 },
  @{ Name = "LargeTile.scale-200.png"; W = 620; H = 620; Ratio = 0.62 },

  @{ Name = "Wide310x150Logo.png"; W = 310; H = 150; Ratio = 0.68 },
  @{ Name = "Wide310x150Logo.scale-100.png"; W = 310; H = 150; Ratio = 0.68 },
  @{ Name = "Wide310x150Logo.scale-200.png"; W = 620; H = 300; Ratio = 0.68 },

  @{ Name = "SplashScreen.png"; W = 620; H = 300; Ratio = 0.62 },
  @{ Name = "SplashScreen.scale-100.png"; W = 620; H = 300; Ratio = 0.62 },
  @{ Name = "SplashScreen.scale-200.png"; W = 1240; H = 600; Ratio = 0.62 }
)

foreach ($asset in $assets) {
  $dest = Join-Path $imagesDir $asset.Name
  New-PaddedIcon -SourcePath $sourceIcon -DestPath $dest -Width $asset.W -Height $asset.H -ScaleRatio $asset.Ratio
}

# 3. Locate latest installed Windows 10/11 SDK tools (makepri.exe + makeappx.exe)
$sdkBinRoot = "C:\Program Files (x86)\Windows Kits\10\bin"
if (-not (Test-Path $sdkBinRoot)) {
  throw "Windows SDK not found at $sdkBinRoot"
}

$makeAppx = Get-ChildItem -Path $sdkBinRoot -Filter "makeappx.exe" -Recurse |
  Where-Object { $_.FullName -match '\\x64\\' } |
  Sort-Object FullName -Descending |
  Select-Object -First 1

$makePri = Get-ChildItem -Path $sdkBinRoot -Filter "makepri.exe" -Recurse |
  Where-Object { $_.FullName -match '\\x64\\' } |
  Sort-Object FullName -Descending |
  Select-Object -First 1

if (-not $makeAppx -or -not $makePri) {
  throw "Could not locate x64 makeappx.exe and makepri.exe inside $sdkBinRoot"
}

Write-Host "Using MakePri : $($makePri.FullName)"
Write-Host "Using MakeAppx: $($makeAppx.FullName)"

# 4. Build resources.pri so Windows resolves scaled tile/icon assets cleanly
$priConfigPath = Join-Path $PSScriptRoot "priconfig.xml"
$priOutPath = Join-Path $pkgDir "resources.pri"
& $makePri.FullName createconfig /cf $priConfigPath /dq en-US /o
if ($LASTEXITCODE -ne 0) { throw "makepri createconfig failed ($LASTEXITCODE)" }

& $makePri.FullName new /pr $pkgDir /cf $priConfigPath /mn $manifestPath /o /of $priOutPath
if ($LASTEXITCODE -ne 0) { throw "makepri new failed ($LASTEXITCODE)" }

# 5. Pack neutral .msix and wrap into .msixbundle for Partner Center upload
$msixPath = Join-Path $bundleInDir "Odyssey.msix"
& $makeAppx.FullName pack /d $pkgDir /p $msixPath /o /h SHA256
if ($LASTEXITCODE -ne 0) { throw "makeappx pack failed ($LASTEXITCODE)" }

$bundlePath = Join-Path $outDir "Odyssey.msixbundle"
& $makeAppx.FullName bundle /d $bundleInDir /p $bundlePath /o
if ($LASTEXITCODE -ne 0) { throw "makeappx bundle failed ($LASTEXITCODE)" }

Copy-Item $msixPath (Join-Path $outDir "Odyssey.msix") -Force

# Clean up staging directories
Remove-Item $pkgDir -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item $bundleInDir -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item $priConfigPath -Force -ErrorAction SilentlyContinue

Write-Host ""
Write-Host "Built Microsoft Store MSIX submission artifacts via Windows SDK:"
Get-ChildItem -Path $outDir -File | ForEach-Object {
  $mb = [Math]::Round($_.Length / 1MB, 2)
  $hash = (Get-FileHash $_.FullName -Algorithm SHA256).Hash
  Write-Host ("  - {0} ({1} MB) SHA256={2}" -f $_.Name, $mb, $hash)
}
