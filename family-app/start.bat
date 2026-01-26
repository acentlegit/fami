@echo off
echo ========================================
echo Starting Family Application
echo ========================================
echo.

echo Checking if MongoDB is running...
tasklist /FI "IMAGENAME eq mongod.exe" 2>NUL | find /I /N "mongod.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo MongoDB is running!
) else (
    echo WARNING: MongoDB is not running!
    echo Please start MongoDB first:
    echo   net start MongoDB
    echo.
    pause
)

echo.
echo Starting backend server...
start "Family App - Backend" cmd /k "cd server && npm run dev"

timeout /t 3 /nobreak >nul

echo Starting frontend server...
start "Family App - Frontend" cmd /k "cd client && npm start"

echo.
echo ========================================
echo Family Application is starting...
echo ========================================
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Press any key to close this window...
pause >nul
