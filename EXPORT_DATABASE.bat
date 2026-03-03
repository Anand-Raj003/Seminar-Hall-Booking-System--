@echo off
REM MongoDB Database Export Script for Windows
REM This script exports the seminar_hall_booking database

echo ========================================
echo MongoDB Database Export Script
echo ========================================
echo.

REM Create backup directory with timestamp
for /f "tokens=2-4 delims=/ " %%a in ('date /t') do (set mydate=%%c-%%a-%%b)
for /f "tokens=1-2 delims=/:" %%a in ('time /t') do (set mytime=%%a%%b)
set mytime=%mytime: =0%
set backup_dir=backup_%mydate%_%mytime%

echo Creating backup directory: %backup_dir%
mkdir %backup_dir% 2>nul

echo.
echo Exporting database: seminar_hall_booking
echo.

REM Export database
mongodump --uri="mongodb://localhost:27017/seminar_hall_booking" --out=./%backup_dir%

if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo Export completed successfully!
    echo ========================================
    echo.
    echo Backup location: %cd%\%backup_dir%
    echo.
    
    REM Create ZIP file
    echo Creating ZIP archive...
    powershell -command "Compress-Archive -Path './%backup_dir%' -DestinationPath './seminar_hall_booking_backup_%mydate%_%mytime%.zip' -Force"
    
    echo.
    echo ZIP file created: seminar_hall_booking_backup_%mydate%_%mytime%.zip
    echo.
) else (
    echo.
    echo ========================================
    echo Export failed!
    echo ========================================
    echo.
    echo Please check:
    echo 1. MongoDB is running
    echo 2. Database name is correct
    echo 3. MongoDB tools are installed
    echo.
)

pause

