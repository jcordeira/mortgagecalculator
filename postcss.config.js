$ErrorActionPreference = "Stop"

$nodeVersion = "v22.15.0"
$nodeFolder = "node-$nodeVersion-win-x64"
$toolsDir = Join-Path (Get-Location) ".tools"
$zipPath = Join-Path $toolsDir "$nodeFolder.zip"
$nodeDir = Join-Path $toolsDir $nodeFolder
$nodeUrl = "https://nodejs.org/dist/$nodeVersion/$nodeFolder.zip"

New-Item -ItemType Directory -Force $toolsDir | Out-Null

if (!(Test-Path $zipPath)) {
  Invoke-WebRequest -Uri $nodeUrl -OutFile $zipPath
}

if (!(Test-Path $nodeDir)) {
  Expand-Archive -Path $zipPath -DestinationPath $toolsDir -Force
}

$npm = Join-Path $nodeDir "npm.cmd"
$npx = Join-Path $nodeDir "npx.cmd"

& $npm install
& $npx vercel deploy --prod --yes --scope joseph-cordeiras-projects-20180740
