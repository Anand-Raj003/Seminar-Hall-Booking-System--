# Server Startup Procedure

## Prerequisites
1. MongoDB must be installed and running
2. Node.js and npm must be installed
3. All dependencies must be installed

---

## Step 1: Start MongoDB

**Option A: If MongoDB is installed as Windows Service:**
```powershell
# Check if MongoDB service is running
Get-Service -Name MongoDB

# If not running, start it:
Start-Service -Name MongoDB
```

**Option B: If MongoDB is installed manually:**
```powershell
# Navigate to MongoDB bin directory (adjust path as needed)
cd "C:\Program Files\MongoDB\Server\7.0\bin"
.\mongod.exe
```

**Option C: If using MongoDB Atlas or remote:**
- Make sure your connection string is correct in `.env` file
- No local MongoDB needed

---

## Step 2: Seed Admin User (First Time Only)

Open **Terminal 1** and run:
```powershell
cd C:\AnandhRaj\shbs1\backend
npm run seed
```

**Expected Output:**
```
Connected to MongoDB
✅ Admin user created successfully!
📧 Email: admin@example.com
🔑 Password: admin123
👤 Role: admin
```

**Note:** If admin already exists, you'll see: "Admin user already exists"

---

## Step 3: Start Backend Server

In **Terminal 1** (same terminal or new one):
```powershell
cd C:\AnandhRaj\shbs1\backend
npm start
```

**Expected Output:**
```
Connected to MongoDB
Server is running on port 3000
```

**Backend URLs:**
- Server: `http://localhost:3000`
- Health Check: `http://localhost:3000/api/health`
- Login API: `http://localhost:3000/api/auth/login`

**Keep this terminal open!** The backend server must keep running.

---

## Step 4: Start Frontend Server

Open **Terminal 2** (new terminal window) and run:

**Option A: Using Python (Recommended):**
```powershell
cd C:\AnandhRaj\shbs1\frontend
python -m http.server 5500
```

**Option B: Using Node.js http-server:**
```powershell
cd C:\AnandhRaj\shbs1\frontend
npx http-server -p 5500
```

**Expected Output:**
```
Starting up http-server, serving ./
Available on:
  http://127.0.0.1:5500
  http://10.92.203.111:5500
Hit CTRL-C to stop the server
```

**Frontend URLs:**
- Home Page: `http://localhost:5500/html/home.html`
- Login Page: `http://localhost:5500/html/login.html`
- Admin Dashboard: `http://localhost:5500/html/admin/admin dashboard.html`

**Keep this terminal open too!** The frontend server must keep running.

---

## Step 5: Test the Application

1. Open your browser
2. Go to: `http://localhost:5500/html/home.html`
3. Click "LOGIN HERE" button
4. Enter credentials:
   - **Email:** `admin@example.com`
   - **Password:** `admin123`
5. Click "Login"
6. You should be redirected to the Admin Dashboard

---

## Troubleshooting

### Port 3000 Already in Use (Backend)
```powershell
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Then restart backend
cd C:\AnandhRaj\shbs1\backend
npm start
```

### Port 5500 Already in Use (Frontend)
```powershell
# Find process using port 5500
netstat -ano | findstr :5500

# Kill the process
taskkill /PID <PID> /F

# Then restart frontend with different port
cd C:\AnandhRaj\shbs1\frontend
python -m http.server 5501
# Or
npx http-server -p 5501
```

### MongoDB Connection Error
- Make sure MongoDB is running
- Check MongoDB connection string in `backend/.env` file
- Default: `mongodb://localhost:27017/seminar_hall_booking`

### Cannot Install Dependencies
```powershell
cd C:\AnandhRaj\shbs1\backend
npm install
```

---

## Quick Start Commands Summary

**Terminal 1 (Backend):**
```powershell
cd C:\AnandhRaj\shbs1\backend
npm start
```

**Terminal 2 (Frontend):**
```powershell
cd C:\AnandhRaj\shbs1\frontend
python -m http.server 5500
```

**Browser:**
```
http://localhost:5500/html/home.html
```

---

## Admin Login Credentials
- **Email:** `admin@example.com`
- **Password:** `admin123`

