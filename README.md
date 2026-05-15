$ErrorActionPreference = "Stop"

$nodeVersion = "v22.15.0"
$nodeFolder = "node-$nodeVersion-win-x64"
$toolsDir = Join-Path (Get-Location) ".tools"
$nodeDir = Join-Path $toolsDir $nodeFolder
$npm = Join-Path $nodeDir "npm.cmd"
$cliDir = Join-Path $toolsDir "vercel-cli"
$cacheDir = Join-Path $toolsDir "npm-cache"

if (!(Test-Path $npm)) {
  throw "Portable Node was not found. Run scripts/deploy-vercel.ps1 first."
}

New-Item -ItemType Directory -Force $cliDir | Out-Null
New-Item -ItemType Directory -Force $cacheDir | Out-Null

$env:NPM_CONFIG_CACHE = $cacheDir
$env:NPM_CONFIG_FUND = "false"
$env:NPM_CONFIG_AUDIT = "false"

& $npm install --prefix $cliDir --ignore-scripts vercel@53.0.1
if ($LASTEXITCODE -ne 0) {
  exit $LASTEXITCODE
}
