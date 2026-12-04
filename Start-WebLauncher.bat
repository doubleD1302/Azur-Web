@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist node_modules (
  echo Dang cai dat thu vien...
  call npm install --no-audit --no-fund
)
if not exist dist\index.html call npm run build
echo Mo Pixel Launcher tai http://127.0.0.1:4173
start "" http://127.0.0.1:4173
call npm run preview
