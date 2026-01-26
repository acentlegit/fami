@echo off
echo ========================================
echo Family Application - Installation Script
echo ========================================
echo.

echo [1/5] Installing server dependencies...
cd server
call npm install
if %errorlevel% neq 0 (
    echo Error: Server installation failed!
    pause
    exit /b 1
)
echo Server dependencies installed successfully!
echo.

echo [2/5] Setting up server environment...
if not exist .env (
    copy .env.example .env
    echo .env file created. Please edit it with your configuration.
) else (
    echo .env file already exists.
)
echo.

echo [3/5] Installing client dependencies...
cd ..\client
call npm install
if %errorlevel% neq 0 (
    echo Error: Client installation failed!
    pause
    exit /b 1
)
echo Client dependencies installed successfully!
echo.

echo [4/5] Setting up client environment...
if not exist .env (
    copy .env.example .env
    echo .env file created.
) else (
    echo .env file already exists.
)
echo.

cd ..

echo [5/5] Installation complete!
echo.
echo ========================================
echo Next Steps:
echo ========================================
echo 1. Make sure MongoDB is running
echo 2. Edit server/.env with your configuration
echo 3. Edit client/.env if needed
echo 4. Run 'npm run dev' to start both servers
echo.
echo For detailed instructions, see QUICKSTART.md
echo ========================================
echo.
pause
