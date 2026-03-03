# MongoDB Database Export & Import Guide

This guide explains how to export and import your MongoDB database for backup or sharing.

## 📤 Export Database (Backup)

### Method 1: Using MongoDB Compass (GUI - Easiest)

#### Step 1: Open MongoDB Compass
1. Launch **MongoDB Compass**
2. Connect to your local MongoDB instance:
   - Connection String: `mongodb://localhost:27017`
   - Or click "Connect" if already configured

#### Step 2: Select Database
1. In the left sidebar, find your database: `seminar_hall_booking`
2. Click on the database name to expand it

#### Step 3: Export Collections
1. Click on a collection (e.g., `users`, `halls`, `departments`, `bookings`)
2. Click the **"Export Collection"** button (usually at the top)
3. Choose export format:
   - **JSON** (recommended for sharing)
   - **CSV** (for spreadsheet applications)
4. Select fields to export (or export all)
5. Click **"Export"** and choose save location
6. Repeat for each collection you want to export

#### Step 4: Export All Collections at Once
1. Right-click on the database name: `seminar_hall_booking`
2. Select **"Export Database"** (if available)
3. Choose export format and location
4. Click **"Export"**

---

### Method 2: Using Command Line (mongodump) - Recommended

#### Step 1: Open Terminal/Command Prompt
- **Windows**: PowerShell or Command Prompt
- **macOS/Linux**: Terminal

#### Step 2: Navigate to Export Location
```bash
# Create a folder for exports (optional)
mkdir mongodb-backup
cd mongodb-backup
```

#### Step 3: Export Entire Database
```bash
# Export entire database
mongodump --uri="mongodb://localhost:27017/seminar_hall_booking" --out=./backup

# Or if MongoDB is on default port
mongodump --db=seminar_hall_booking --out=./backup
```

#### Step 4: Export Specific Collection
```bash
# Export only specific collection
mongodump --uri="mongodb://localhost:27017/seminar_hall_booking" --collection=users --out=./backup
mongodump --uri="mongodb://localhost:27017/seminar_hall_booking" --collection=halls --out=./backup
mongodump --uri="mongodb://localhost:27017/seminar_hall_booking" --collection=departments --out=./backup
mongodump --uri="mongodb://localhost:27017/seminar_hall_booking" --collection=bookings --out=./backup
```

#### Step 5: Create Compressed Archive (Optional)
```bash
# Windows (PowerShell)
Compress-Archive -Path ./backup -DestinationPath ./seminar_hall_booking_backup.zip

# macOS/Linux
tar -czf seminar_hall_booking_backup.tar.gz ./backup
```

**Export Location:**
- The backup will be saved in: `./backup/seminar_hall_booking/`
- Contains `.bson` files (binary JSON) and metadata

---

### Method 3: Export as JSON (mongoexport)

#### Export Single Collection as JSON
```bash
# Export users collection
mongoexport --uri="mongodb://localhost:27017/seminar_hall_booking" --collection=users --out=users.json

# Export halls collection
mongoexport --uri="mongodb://localhost:27017/seminar_hall_booking" --collection=halls --out=halls.json

# Export departments collection
mongoexport --uri="mongodb://localhost:27017/seminar_hall_booking" --collection=departments --out=departments.json

# Export bookings collection
mongoexport --uri="mongodb://localhost:27017/seminar_hall_booking" --collection=bookings --out=bookings.json
```

#### Export with Pretty Formatting
```bash
mongoexport --uri="mongodb://localhost:27017/seminar_hall_booking" --collection=users --out=users.json --pretty
```

---

## 📥 Import Database (Restore)

### Method 1: Using MongoDB Compass (GUI)

#### Step 1: Open MongoDB Compass
1. Launch **MongoDB Compass**
2. Connect to your local MongoDB instance

#### Step 2: Import Collection
1. Select the database (or create new: `seminar_hall_booking`)
2. Click **"Import Data"** button
3. Choose file format (JSON, CSV, etc.)
4. Select the exported file
5. Map fields if needed
6. Click **"Import"**

---

### Method 2: Using Command Line (mongorestore)

#### Step 1: Ensure MongoDB is Running
```bash
# Check if MongoDB is running
mongosh  # Should connect successfully
```

#### Step 2: Restore Entire Database
```bash
# Restore from backup folder
mongorestore --uri="mongodb://localhost:27017" ./backup

# Or specify database name
mongorestore --uri="mongodb://localhost:27017" --db=seminar_hall_booking ./backup/seminar_hall_booking
```

#### Step 3: Restore Specific Collection
```bash
# Restore only users collection
mongorestore --uri="mongodb://localhost:27017" --db=seminar_hall_booking --collection=users ./backup/seminar_hall_booking/users.bson
```

#### Step 4: Restore from Compressed Archive
```bash
# Windows (PowerShell)
Expand-Archive -Path ./seminar_hall_booking_backup.zip -DestinationPath ./restore
mongorestore --uri="mongodb://localhost:27017" ./restore/backup

# macOS/Linux
tar -xzf seminar_hall_booking_backup.tar.gz
mongorestore --uri="mongodb://localhost:27017" ./backup
```

---

### Method 3: Import JSON (mongoimport)

#### Import Single Collection
```bash
# Import users collection
mongoimport --uri="mongodb://localhost:27017/seminar_hall_booking" --collection=users --file=users.json

# Import halls collection
mongoimport --uri="mongodb://localhost:27017/seminar_hall_booking" --collection=halls --file=halls.json

# Import departments collection
mongoimport --uri="mongodb://localhost:27017/seminar_hall_booking" --collection=departments --file=departments.json

# Import bookings collection
mongoimport --uri="mongodb://localhost:27017/seminar_hall_booking" --collection=bookings --file=bookings.json
```

#### Import with Drop (Replace Existing Data)
```bash
# Drop existing collection before importing
mongoimport --uri="mongodb://localhost:27017/seminar_hall_booking" --collection=users --file=users.json --drop
```

---

## 🔄 Complete Export/Import Workflow

### Export Database for Sharing:

```bash
# 1. Create backup directory
mkdir mongodb-backup
cd mongodb-backup

# 2. Export entire database
mongodump --uri="mongodb://localhost:27017/seminar_hall_booking" --out=./backup

# 3. Create ZIP file (Windows)
Compress-Archive -Path ./backup -DestinationPath ../seminar_hall_booking_backup.zip

# 3. Create TAR.GZ file (macOS/Linux)
tar -czf ../seminar_hall_booking_backup.tar.gz ./backup

# 4. Share the ZIP/TAR.GZ file
```

### Import Database on Another Machine:

```bash
# 1. Extract the backup file
# Windows:
Expand-Archive -Path seminar_hall_booking_backup.zip -DestinationPath ./restore

# macOS/Linux:
tar -xzf seminar_hall_booking_backup.tar.gz

# 2. Restore database
mongorestore --uri="mongodb://localhost:27017" ./restore/backup

# Or if extracted differently:
mongorestore --uri="mongodb://localhost:27017" ./backup
```

---

## 📋 Quick Reference Commands

### Export Commands:
```bash
# Export entire database
mongodump --db=seminar_hall_booking --out=./backup

# Export as JSON
mongoexport --db=seminar_hall_booking --collection=users --out=users.json

# Export with query filter
mongoexport --db=seminar_hall_booking --collection=bookings --query='{"status":"approved"}' --out=approved_bookings.json
```

### Import Commands:
```bash
# Restore entire database
mongorestore --db=seminar_hall_booking ./backup/seminar_hall_booking

# Import JSON file
mongoimport --db=seminar_hall_booking --collection=users --file=users.json

# Import and drop existing
mongoimport --db=seminar_hall_booking --collection=users --file=users.json --drop
```

---

## ⚠️ Important Notes

1. **Backup Before Import**: Always backup existing data before importing
2. **Database Name**: Ensure database name matches (`seminar_hall_booking`)
3. **MongoDB Version**: Export/import works across MongoDB versions, but newer versions are recommended
4. **File Size**: Large databases may take time to export/import
5. **Permissions**: Ensure you have read/write permissions for export/import locations

---

## 🐛 Troubleshooting

### Issue: `mongodump: command not found`
**Solution**: Add MongoDB bin directory to PATH, or use full path:
```bash
# Windows
"C:\Program Files\MongoDB\Server\7.0\bin\mongodump.exe" --db=seminar_hall_booking --out=./backup

# macOS (Homebrew)
/usr/local/bin/mongodump --db=seminar_hall_booking --out=./backup
```

### Issue: Connection refused
**Solution**: Ensure MongoDB service is running:
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

### Issue: Permission denied
**Solution**: Run with appropriate permissions or change export location

---

## 📦 What Gets Exported

When you export the database, you'll get:
- **users** collection (admin and HOD accounts)
- **halls** collection (all hall data and images references)
- **departments** collection (department information)
- **bookings** collection (all booking requests)

**Note**: Image files in `frontend/assets/uploads/` are NOT included in database export. Share them separately if needed.

---

## ✅ Best Practices

1. **Regular Backups**: Export database regularly for backup
2. **Version Control**: Name backups with dates: `backup_2024-01-15.zip`
3. **Test Restore**: Test import on a test database before production
4. **Compress**: Always compress large backups to save space
5. **Verify**: Check backup files exist and are not corrupted

---

**Happy Exporting! 📤**

