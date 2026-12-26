@echo off
rem Plays the game in the browser on this computer.
where node >nul 2>nul
if errorlevel 1 (
  echo The game needs Node.js. Get it at https://nodejs.org and start this again.
  pause
  exit /b 1
)
node "%~dp0launch.mjs" %*
if errorlevel 1 pause
