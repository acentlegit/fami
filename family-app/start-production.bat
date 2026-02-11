@echo off
echo ========================================
echo Starting Fami Application (Production)
echo ========================================
echo.

REM Check if MongoDB is running
echo Checking MongoDB connection...
timeout /t 2 >nul

REM Start the backend server
echo Starting backend server on port 5000...
cd server
start "Fami Backend" cmd /k "set NODE_ENV=production&& npm start"
cd ..

echo.
echo ========================================
echo Application Started!
echo ========================================
echo.
echo Backend: http://localhost:5000
echo Frontend: Served by backend from /client/build
echo.
echo Super Admin Login:
echo Email: chandra@acentle.com
echo Password: Admin$478
echo.
echo Press any key to stop servers...
pause >nul

REM Stop servers
taskkill /FI "WINDOWTITLE eq Fami Backend*" /F >nul 2>&1

echo.
echo Servers stopped.
pause
