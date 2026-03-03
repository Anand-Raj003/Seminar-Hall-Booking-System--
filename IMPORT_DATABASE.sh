#!/bin/bash
# MongoDB Database Import Script for macOS/Linux
# This script imports the seminar_hall_booking database from backup

echo "========================================"
echo "MongoDB Database Import Script"
echo "========================================"
echo ""

if [ -z "$1" ]; then
    echo "Usage: ./IMPORT_DATABASE.sh [backup_folder_path]"
    echo "Example: ./IMPORT_DATABASE.sh backup_2024-01-15_10-30-00"
    echo ""
    exit 1
fi

BACKUP_PATH="$1"

echo "Restoring database from: $BACKUP_PATH"
echo ""

# Check if backup path exists
if [ ! -d "$BACKUP_PATH" ]; then
    echo "Error: Backup folder not found: $BACKUP_PATH"
    echo ""
    exit 1
fi

echo "WARNING: This will restore data to the database."
echo "Existing data may be overwritten."
echo ""
read -p "Do you want to continue? (yes/no): " CONFIRM

if [ "$CONFIRM" != "yes" ]; then
    echo "Import cancelled."
    exit 0
fi

echo ""
echo "Importing database..."
echo ""

# Restore database
mongorestore --uri="mongodb://localhost:27017" "$BACKUP_PATH"

if [ $? -eq 0 ]; then
    echo ""
    echo "========================================"
    echo "Import completed successfully!"
    echo "========================================"
    echo ""
else
    echo ""
    echo "========================================"
    echo "Import failed!"
    echo "========================================"
    echo ""
    echo "Please check:"
    echo "1. MongoDB is running"
    echo "2. Backup path is correct"
    echo "3. MongoDB tools are installed"
    echo ""
fi

