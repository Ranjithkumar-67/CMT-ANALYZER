@echo off
cls

echo ===============================================================
echo.
echo          CMT ANALYZER - PREMIUM UI EDITION
echo.
echo ===============================================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed!
    echo.
    echo Please install Node.js from: https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js detected
echo.
echo Starting CMT Analyzer Server...
echo.

REM Start the server
start /B node simple-server.js

REM Wait a moment
timeout /t 3 /nobreak >nul

echo.
echo ===============================================================
echo                    SERVER RUNNING!
echo ===============================================================
echo.
echo Access the application:
echo    http://localhost:3000
echo.
echo Login Credentials:
echo    Username: admin
echo    Password: admin123
echo.
echo    OR try:
echo    john.doe / password123
echo    demo / demo123
echo.
echo What to expect:
echo    * Beautiful animated login page
echo    * Vibrant gradients and glassmorphism
echo    * Interactive dashboard with smooth animations
echo    * Confetti celebration on analysis!
echo.
echo Sample files are in the 'samples' folder
echo.
echo To stop the server: Close this window or press Ctrl+C
echo.
echo ===============================================================
echo.
echo Press Ctrl+C to stop the server...
echo.

REM Keep window open
pause >nul
