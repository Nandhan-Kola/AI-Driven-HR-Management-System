@echo off
echo ========================================
echo  AI HR System - Setup Script (Windows)
echo ========================================
echo.

echo [1/4] Setting up Backend...
cd backend
if not exist .env (
  copy .env.example .env
  echo .env file created. Please edit backend\.env with your API keys before continuing.
  pause
)
npm install
echo Backend dependencies installed!
echo.

echo [2/4] Setting up Frontend...
cd ..\frontend
npm install
echo Frontend dependencies installed!
echo.

echo ========================================
echo  Setup Complete!
echo ========================================
echo.
echo To start the app:
echo.
echo  Terminal 1 (Backend):
echo    cd backend
echo    npm run dev
echo.
echo  Terminal 2 (Frontend):
echo    cd frontend
echo    npm start
echo.
echo Then open: http://localhost:3000
echo.
pause
