@echo off
rem Apre l'editor delle piste nel browser. Per chiuderlo basta chiudere questa finestra.
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Manca Node.js: si scarica da https://nodejs.org
  pause
  exit /b 1
)
node strumenti\editor.js
pause
