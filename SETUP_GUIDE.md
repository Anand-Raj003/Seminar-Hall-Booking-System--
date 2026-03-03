# Quick Setup Guide

## 🚀 Quick Start (5 Minutes)

### 1. Install Prerequisites

**Node.js:**
- Download from: https://nodejs.org/
- Install and verify: `node --version` (should show v16+)

**MongoDB:**
- Download from: https://www.mongodb.com/try/download/community
- Install and start MongoDB service

### 2. Install Dependencies

```bash
cd backend
npm install
```

### 3. Configure Environment

Create `backend/.env` file:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/seminar_hall_booking
JWT_SECRET=your-secret-key-here
```

### 4. Seed Database

```bash
cd backend
npm run seed
```

### 5. Start Server

```bash
cd backend
npm start
```

### 6. Access Application

Open browser: http://localhost:3000

**Login:**
- Email: `admin@example.com`
- Password: `admin123`

---

## 📦 Required Packages

All packages are installed automatically with `npm install`. Here's what gets installed:

### Production Dependencies:
- `express` - Web framework
- `mongoose` - MongoDB driver
- `jsonwebtoken` - Authentication
- `bcryptjs` - Password hashing
- `cookie-parser` - Cookie handling
- `cors` - CORS support
- `dotenv` - Environment variables
- `multer` - File uploads
- `nodemailer` - Email sending

### Development Dependencies:
- `nodemon` - Auto-reload server

---

## ✅ Checklist

Before running the project, ensure:

- [ ] Node.js installed (v16+)
- [ ] MongoDB installed and running
- [ ] `npm install` completed successfully
- [ ] `.env` file created in `backend/` directory
- [ ] Database seeded (`npm run seed`)
- [ ] MongoDB service is running
- [ ] Port 3000 is available

---

## 🔧 Common Commands

```bash
# Install dependencies
npm install

# Start server (production)
npm start

# Start server (development with auto-reload)
npm run dev

# Seed database
npm run seed

# Check Node.js version
node --version

# Check MongoDB version
mongod --version
```

---

For detailed information, see [README.md](README.md)

