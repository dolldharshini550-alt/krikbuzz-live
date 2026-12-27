@echo off
set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
echo Stopping any old process on port 5000 or 5173...
powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 5000,5173 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"

echo Starting Krikbuzz Live Backend (http://localhost:5000)...
start "Krikbuzz Live Backend" cmd /k "cd /d ""%~dp0backend"" && npm.cmd start"

echo Starting Krikbuzz Live Frontend (http://localhost:5173)...
start "Krikbuzz Live Frontend" cmd /k "cd /d ""%~dp0frontend"" && npm.cmd run dev"

timeout /t 3 /nobreak >nul
start "" http://localhost:5173
