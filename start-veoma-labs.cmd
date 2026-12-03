@echo off
cd /d "%~dp0"
echo Starting Veoma Labs UI on http://localhost:3000 ...
start "" http://localhost:3000
npm run dev
