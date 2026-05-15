$ErrorActionPreference = "Stop"

$toolsDir = Join-Path (Get-Location) ".tools"
$node = Join-Path $toolsDir "node-v22.15.0-win-x64\node.exe"
$vercel = Join-Path $toolsDir "vercel-cli\node_modules\vercel\dist\index.js"

if (!(Test-Path $vercel)) {
  throw "Vercel CLI was not found. Run scripts/install-vercel-cli.ps1 first."
}

$projectName = "mortgage-scenario-calculator"
$scope = "joseph-cordeiras-projects-20180740"

& $node $vercel link --yes --project $projectName --scope $scope
if ($LASTEXITCODE -ne 0) {
  exit $LASTEXITCODE
}

& $node $vercel deploy --prod --yes --scope $scope
if ($LASTEXITCODE -ne 0) {
  exit $LASTEXITCODE
}
