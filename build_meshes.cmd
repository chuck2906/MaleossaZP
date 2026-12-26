@echo off
rem Prepara i modelli 3D di parts per il gioco: aggiorna modelli, gioco.js e il numero di versione.
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Manca Node.js: si scarica da https://nodejs.org
  pause
  exit /b 1
)
echo Preparo i modelli 3D...
node strumenti\pacchetto.js auto
if errorlevel 1 (
  echo.
  echo Non ho aggiornato il gioco: correggi gli errori qui sopra e riprova.
  pause
  exit /b 1
)
echo.
echo Fatto. Se ci sono novita, fai commit e push di tutto, comprese le cartelle parts e modelli.
pause
