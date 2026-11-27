@echo off
setlocal
pushd "%~dp0" || exit /b 1

where node.exe >nul 2>nul
if errorlevel 1 goto missing_node
where npm.cmd >nul 2>nul
if errorlevel 1 goto missing_node
node -e "const [major, minor] = process.versions.node.split('.').map(Number); process.exit(major > 22 || (major === 22 && minor >= 12) ? 0 : 1)"
if errorlevel 1 goto old_node

if not exist "node_modules\.bin\vite.cmd" (
  echo Installing the locked Jessel Plaga dependencies...
  call npm.cmd ci
  if errorlevel 1 goto install_failed
)

echo Starting the live Jessel Plaga preview. Press Ctrl+C to stop it.
call npm.cmd run dev -- --open
if errorlevel 1 goto start_failed
popd
exit /b 0

:missing_node
echo Node.js or npm was not found. Install Node.js 22.12 or later from https://nodejs.org/ and reopen VS Code.
goto failed

:old_node
echo Jessel Plaga needs Node.js 22.12 or later. Install a current Node.js release and reopen VS Code.
goto failed

:install_failed
echo Dependency installation failed. See the npm error above.
goto failed

:start_failed
echo Vite could not start. See the error above.
goto failed

:failed
popd
pause
exit /b 1
