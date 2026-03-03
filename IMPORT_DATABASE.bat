@echo off
REM MongoDB Database Import Script for Windows
REM This script imports the seminar_hall_booking database from backup

echo ========================================
echo MongoDB Database Import Script
echo ========================================
echo.

if "%1"=="" (
    echo Usage: IMPORT_DATABASE.bat [backup_folder_path]
    echo Example: IMPORT_DATABASE.bat backup_2024-01-15_10-30-00
    echo.
    pause
    exit /b
)

set BACKUP_PATH=%1

echo Restoring database from: %BACKUP_PATH%
echo.

REM Check if backup path exists
if not exist "%BACKUP_PATH%" (
    echo Error: Backup folder not found: %BACKUP_PATH%
    echo.
    pause
    exit /b
)

echo WARNING: This will restore data to the database.
echo Existing data may be overwritten.
echo.
set /p CONFIRM="Do you want to continue? (yes/no): "

if /i not "%CONFIRM%"=="yes" (
    echo Import cancelled.
    pause
    exit /b
)

echo.
echo Importing database...
echo.

REM Restore database
mongorestore --uri="mongodb://localhost:27017" "%BACKUP_PATH%"

if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo Import completed successfully!
    echo ========================================
    echo.
) else (
    echo.
    echo ========================================
    echo Import failed!
    echo ========================================
    echo.
    echo Please check:
    echo 1. MongoDB is running
    echo 2. Backup path is correct
    echo 3. MongoDB tools are installed
    echo.
)

pause

