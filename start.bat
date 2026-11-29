@echo off
cd /d "C:\Users\umama\Desktop\Website development\Starter Package 45\Super Market\supermarket-website"
echo ==========================================
echo Emerald Grocers - Mock Database Setup
echo ==========================================
echo.
echo 1. Creating SQLite database + seeding mock data...
npm run db:mock
echo.
echo 2. Starting development server...
echo.
npm run dev
