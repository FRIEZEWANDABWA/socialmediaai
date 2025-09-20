@echo off
echo ========================================
echo Social Media AI - Setup Script
echo ========================================

echo.
echo Installing dependencies...
npm install

echo.
echo Creating environment file...
if not exist .env (
    copy .env.example .env
    echo Created .env file - Please add your API keys!
) else (
    echo .env file already exists
)

echo.
echo Setup completed!
echo.
echo Next steps:
echo 1. Edit .env file and add your API keys
echo 2. Run: npm start
echo 3. Open: http://localhost:3000
echo.
pause