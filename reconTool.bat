@echo off
echo Starting ReconAI...

start "ReconAI Backend" cmd /k "cd /d %~dp0backend && venv\Scripts\activate && uvicorn main:app --reload"
timeout /t 2 /nobreak >nul
start "ReconAI Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo Both servers starting. Open http://localhost:5173
