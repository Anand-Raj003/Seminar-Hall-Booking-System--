#!/bin/bash
# MongoDB Database Export Script for macOS/Linux
# This script exports the seminar_hall_booking database

echo "========================================"
echo "MongoDB Database Export Script"
echo "========================================"
echo ""

# Create backup directory with timestamp
BACKUP_DIR="backup_$(date +%Y-%m-%d_%H-%M-%S)"
echo "Creating backup directory: $BACKUP_DIR"
mkdir -p "$BACKUP_DIR"

echo ""
echo "Exporting database: seminar_hall_booking"
echo ""

# Export database
mongodump --uri="mongodb://localhost:27017/seminar_hall_booking" --out="./$BACKUP_DIR"

if [ $? -eq 0 ]; then
    echo ""
    echo "========================================"
    echo "Export completed successfully!"
    echo "========================================"
    echo ""
    echo "Backup location: $(pwd)/$BACKUP_DIR"
    echo ""
    
    # Create compressed archive
    echo "Creating compressed archive..."
    tar -czf "seminar_hall_booking_backup_$(date +%Y-%m-%d_%H-%M-%S).tar.gz" "$BACKUP_DIR"
    
    echo ""
    echo "Archive created: seminar_hall_booking_backup_$(date +%Y-%m-%d_%H-%M-%S).tar.gz"
    echo ""
else
    echo ""
    echo "========================================"
    echo "Export failed!"
    echo "========================================"
    echo ""
    echo "Please check:"
    echo "1. MongoDB is running"
    echo "2. Database name is correct"
    echo "3. MongoDB tools are installed"
    echo ""
fi

