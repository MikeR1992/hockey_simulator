@echo off
REM Hockey Simulator launcher (Windows). Double-click to play.
REM Optional: set PORT=8081 before running to use a different port.
setlocal
cd /d "%~dp0"
if "%PORT%"=="" set PORT=8080

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo Node.js was not found on this PC.
  echo.
  echo Install Node.js LTS from https://nodejs.org
  echo   or run in a terminal:  winget install OpenJS.NodeJS.LTS
  echo.
  echo Then close this window and double-click play.bat again.
  echo.
  pause
  exit /b 1
)

echo Starting Hockey Simulator server on port %PORT% ...
start "Hockey Simulator Server" cmd /k "set PORT=%PORT%&& node scripts\game_server.mjs"

REM give the server ~1.5s to start
ping -n 3 127.0.0.1 >nul

start "" "http://localhost:%PORT%/?play=1"
echo.
echo The game opened in your browser. Keep the "Hockey Simulator Server" window open while playing.
echo Friends on Radmin VPN: see the server window for the address to share.
endlocal
