@echo off
rem Apre in Blender i pezzi di uno scooter o del paesaggio. Si puo trascinarci sopra una cartella di parts.
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Manca Node.js: si scarica da https://nodejs.org
  pause
  exit /b 1
)
node strumenti\blender.js %1
if errorlevel 1 pause
