param(
    [string]$Platform = "$env:LOCALAPPDATA/JianlianBuildTools/android-36",
    [string]$BuildTools = "$env:LOCALAPPDATA/JianlianBuildTools/android-16",
    [string]$BuildRoot = [IO.Path]::GetTempPath()
)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$project = Split-Path $PSScriptRoot
$scratch = Join-Path $BuildRoot ('jianlian-android-' + [guid]::NewGuid())
$web = New-Item -ItemType Directory -Path (Join-Path $scratch 'assets') -Force
$classes = New-Item -ItemType Directory -Path (Join-Path $scratch 'classes')
$dex = New-Item -ItemType Directory -Path (Join-Path $scratch 'dex')
foreach ($file in 'index.html','interface.css','app.js','training-data.js','training-review.js','agent-bridge.js','feature-views.js','exercise-sample.js','calendar.js','views.js','workout.js','assets') {
    Copy-Item -LiteralPath (Join-Path $project $file) -Destination $web.FullName -Recurse
}
$platformJar = Join-Path $scratch 'android.jar'
Copy-Item -LiteralPath (Join-Path $Platform 'android.jar') -Destination $platformJar
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'AndroidManifest.xml') -Destination $scratch
$sources = (Get-ChildItem $PSScriptRoot -Filter '*.java').FullName
& javac -encoding UTF-8 -source 8 -target 8 -classpath $platformJar -d $classes.FullName $sources
$compiled = Join-Path $scratch 'compiled.jar'
& jar cf $compiled -C $classes.FullName .
& (Join-Path $BuildTools 'd8.bat') --lib $platformJar --min-api 26 --output $dex.FullName $compiled
$unsigned = Join-Path $scratch 'unsigned.apk'
& (Join-Path $BuildTools 'aapt.exe') package -f -M (Join-Path $scratch 'AndroidManifest.xml') -A $web.FullName -I $platformJar -F $unsigned
Push-Location $dex.FullName
try { & (Join-Path $BuildTools 'aapt.exe') add $unsigned classes.dex } finally { Pop-Location }
$aligned = Join-Path $scratch 'aligned.apk'
& (Join-Path $BuildTools 'zipalign.exe') -P 16 -f 4 $unsigned $aligned
$signDir = New-Item -Force -ItemType Directory "$env:LOCALAPPDATA/JianlianBuildTools/signing"
$key = Join-Path $signDir.FullName 'debug.keystore'
if (!(Test-Path -LiteralPath $key)) {
    & keytool -genkeypair -keystore $key -alias androiddebugkey -storepass android -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname 'CN=Jianlian Debug'
}
$output = Join-Path $PSScriptRoot 'jianlian-test.apk'
$candidate = Join-Path $scratch 'signed.apk'
& (Join-Path $BuildTools 'apksigner.bat') sign --ks $key --ks-pass pass:android --out $candidate $aligned
& (Join-Path $BuildTools 'apksigner.bat') verify --verbose $candidate
$staged = "$output.new"
Copy-Item $candidate -Destination $staged -Force
if (Test-Path $output) { [IO.File]::Replace($staged, $output, [NullString]::Value) } else { Move-Item $staged $output }
if (Test-Path "$candidate.idsig") { Copy-Item "$candidate.idsig" -Destination "$output.idsig" -Force }
Get-Item -LiteralPath $output | Select-Object FullName, Length
