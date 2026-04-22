@echo off
REM Setup script for Streaming Platform (Windows)

echo 🚀 Starting Streaming Platform Setup...
echo.

REM Backend setup
echo 📦 Setting up Backend...
cd backend

REM Create .env if it doesn't exist
if not exist .env (
    copy .env.example .env
    echo ✅ Created backend\.env - Please update with your settings
) else (
    echo ✅ backend\.env already exists
)

REM Frontend setup
echo 📦 Setting up Frontend...
cd ..\frontend

REM Check if npm exists
where npm >nul 2>nul
if errorlevel 1 (
    echo ⚠️  npm not found. Please install Node.js first.
    goto end
)

echo 📥 Installing frontend dependencies...
call npm install
echo ✅ Frontend dependencies installed

cd ..

echo.
echo ✅ Setup complete!
echo.
echo Next steps:
echo 1. Update backend\.env with your settings (SECRET_KEY, DATABASE_URL, etc.)
echo 2. Run: docker-compose up -d
echo 3. Access the app at http://localhost:3000
echo.

:end
pause
