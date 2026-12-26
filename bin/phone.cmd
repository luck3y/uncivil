@echo off
rem Serves the game to phones and tablets on the same Wi-Fi.
where node >nul 2>nul
if errorlevel 1 (
  echo The game needs Node.js. Get it at https://nodejs.org and start this again.
  pause
  exit /b 1
)
node "%~dp0launch.mjs" --phone %*
if errorlevel 1 pause
