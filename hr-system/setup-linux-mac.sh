#!/bin/bash
echo "========================================"
echo "  AI HR System - Setup Script (Linux/Mac)"
echo "========================================"
echo ""

echo "[1/3] Setting up Backend..."
cd backend
if [ ! -f .env ]; then
  cp .env.example .env
  echo "⚠️  .env file created. Edit backend/.env with your API keys first!"
  echo "Press Enter when ready..."
  read
fi
npm install
echo "✅ Backend dependencies installed"
echo ""

echo "[2/3] Setting up Frontend..."
cd ../frontend
npm install
echo "✅ Frontend dependencies installed"
echo ""

echo "========================================"
echo "  Setup Complete!"
echo "========================================"
echo ""
echo "To start the app:"
echo ""
echo "  Terminal 1 (Backend):"
echo "    cd backend && npm run dev"
echo ""
echo "  Terminal 2 (Frontend):"
echo "    cd frontend && npm start"
echo ""
echo "Then open: http://localhost:3000"
