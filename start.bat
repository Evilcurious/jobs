@echo off
REM Devzard — one-click starter (opencode runs in background)
REM Double-click this file to start everything
title Devzard — Starting...
cd /d "%~dp0"

echo.
echo  ==========================================
echo   DEVZARD — Talent x Opportunity
echo   Starting opencode + web...
echo  ==========================================
echo.

REM Check Node exists
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
  echo [ERROR] Node.js not found. Install Node 20+ from https://nodejs.org
  pause
  exit /b 1
)

REM Install deps if missing
if not exist "web\node_modules\next\dist\bin\next" (
  echo [1/3] Installing web dependencies...
  call npm --prefix web install
)

if not exist "node_modules" (
  echo [1/3] Installing root dependencies...
  call npm install
)

REM Start opencode in background (minimized)
echo [2/3] Starting opencode in background...
if exist "web\opencode.json" set OPENCODE_CONFIG=web\opencode.json
start /MIN "opencode" cmd /c "npx -y opencode 2> nul || echo opencode not installed — skipping"

REM Start web
echo [3/3] Starting Devzard web on http://localhost:3000
echo.
echo   -> Press Ctrl+C to stop. Keep this window open.
echo   -> Web: http://localhost:3000
echo   -> opencode: running in background (minimized window)
echo.
call npm --prefix web run dev -- -H 127.0.0.1 -p 3000

REM If dev exits, also try to close opencode
taskkill /FI "WINDOWTITLE eq opencode" /T >nul 2>nul
pause
