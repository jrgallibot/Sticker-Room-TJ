$ErrorActionPreference = "Stop"

$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

Write-Host "==> 1. Building TJ Sticktopia web bundle..." -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0) { throw "Web build failed" }

if (-not (Test-Path "$ProjectRoot\android")) {
  Write-Host "==> 2. Adding Capacitor Android project..." -ForegroundColor Cyan
  npx cap add android
  if ($LASTEXITCODE -ne 0) { throw "cap add android failed" }
}

Write-Host "==> 3. Syncing web assets into Android project..." -ForegroundColor Cyan
npx cap sync android
if ($LASTEXITCODE -ne 0) { throw "cap sync android failed" }

# Prevent bundling an old APK inside the newly built APK's web assets
Remove-Item "$ProjectRoot\android\app\src\main\assets\public\downloads" -Recurse -Force -ErrorAction SilentlyContinue

# Copy custom TJ Sticktopia app icon into Android density mipmap folders (excluding anydpi XML folders)
$IconSrc = "$ProjectRoot\public\icons\icon-192.png"
if (Test-Path $IconSrc) {
  Get-ChildItem "$ProjectRoot\android\app\src\main\res" -Directory -Filter "mipmap-*" | Where-Object { $_.Name -notlike "mipmap-anydpi*" } | ForEach-Object {
    Copy-Item $IconSrc (Join-Path $_.FullName "ic_launcher.png") -Force
    Copy-Item $IconSrc (Join-Path $_.FullName "ic_launcher_round.png") -Force
    Copy-Item $IconSrc (Join-Path $_.FullName "ic_launcher_foreground.png") -Force
  }
}

# Configure Android SDK path automatically
$SdkPath = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } elseif ($env:ANDROID_SDK_ROOT) { $env:ANDROID_SDK_ROOT } else { "$env:LOCALAPPDATA\Android\Sdk" }
if (-not (Test-Path $SdkPath)) {
  throw "Android SDK not found at $SdkPath. Install Android Studio or set ANDROID_HOME."
}
$env:ANDROID_HOME = $SdkPath
$env:ANDROID_SDK_ROOT = $SdkPath
$EscapedSdk = $SdkPath.Replace("\", "\\").Replace(":", "\:")
Set-Content -Path "$ProjectRoot\android\local.properties" -Value "sdk.dir=$EscapedSdk" -Encoding ASCII

Write-Host "==> 4. Compiling Android APK with Gradle..." -ForegroundColor Cyan
Push-Location "$ProjectRoot\android"
try {
  .\gradlew.bat assembleDebug
  if ($LASTEXITCODE -ne 0) { throw "Gradle assembleDebug failed" }
} finally {
  Pop-Location
}

$BuiltApk = "$ProjectRoot\android\app\build\outputs\apk\debug\app-debug.apk"
if (-not (Test-Path $BuiltApk)) {
  throw "Expected APK not found at $BuiltApk"
}

New-Item -ItemType Directory -Force -Path "$ProjectRoot\public\downloads" | Out-Null
New-Item -ItemType Directory -Force -Path "$ProjectRoot\dist\downloads" | Out-Null
Copy-Item $BuiltApk "$ProjectRoot\public\downloads\tj-sticktopia.apk" -Force
Copy-Item $BuiltApk "$ProjectRoot\dist\downloads\tj-sticktopia.apk" -Force
Copy-Item $BuiltApk "$ProjectRoot\TJ-Sticktopia.apk" -Force

$SizeMb = [Math]::Round((Get-Item "$ProjectRoot\public\downloads\tj-sticktopia.apk").Length / 1MB, 2)
Write-Host "==> SUCCESS! Built TJ-Sticktopia.apk ($SizeMb MB)" -ForegroundColor Green
Write-Host "    - public/downloads/tj-sticktopia.apk (served on QR Front Page)"
Write-Host "    - TJ-Sticktopia.apk (project root)"
