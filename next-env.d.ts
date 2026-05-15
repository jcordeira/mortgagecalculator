@echo off
setlocal

set "NAME=%~1"
set "VALUE=%~2"
set "NODE=%CD%\.tools\node-v22.15.0-win-x64\node.exe"
set "VERCEL=%CD%\.tools\vercel-cli\node_modules\vercel\dist\index.js"
set "SCOPE=joseph-cordeiras-projects-20180740"

echo(%VALUE%| "%NODE%" "%VERCEL%" env add %NAME% production --scope %SCOPE%
exit /b %ERRORLEVEL%
