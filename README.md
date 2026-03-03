# Seminar Hall Booking System

A web-based application for managing seminar hall bookings with role-based access control (Admin and HOD - Head of Department).

## 📋 Table of Contents

- [System Requirements](#system-requirements)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [Default Credentials](#default-credentials)
- [Project Structure](#project-structure)
- [Features](#features)
- [Troubleshooting](#troubleshooting)

## 🔧 System Requirements

### Minimum Requirements:
- **Operating System**: Windows 10/11, macOS, or Linux
- **RAM**: 4GB minimum (8GB recommended)
- **Storage**: 500MB free space
- **Internet**: Required for downloading packages (not required for running)

## 📦 Prerequisites

Before setting up the project, ensure you have the following installed:

### 1. Node.js (Required)
- **Version**: Node.js 16.x or higher (LTS version recommended)
- **Download**: https://nodejs.org/
- **Verify Installation**:
  ```bash
  node --version
  npm --version
  ```

### 2. MongoDB (Required)
- **Version**: MongoDB 5.0 or higher
- **Download**: https://www.mongodb.com/try/download/community
- **Installation Guide**: 
  - Windows: https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-windows/
  - macOS: https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-os-x/
  - Linux: https://www.mongodb.com/docs/manual/administration/install-on-linux/
- **Verify Installation**:
  ```bash
  mongod --version
  ```

### 3. Git (Optional - for cloning repository)
- **Download**: https://git-scm.com/downloads

## 📥 Installation

### Step 1: Clone or Download the Project
```bash
# If using Git
git clone <repository-url>
cd shbs1

# Or extract the project folder if downloaded as ZIP
```

### Step 2: Install Backend Dependencies
```bash
cd backend
npm install
```

This will install the following packages:
- **express** (^4.18.2) - Web framework
- **mongoose** (^7.5.0) - MongoDB ODM
- **jsonwebtoken** (^9.0.2) - JWT authentication
- **bcryptjs** (^2.4.3) - Password hashing
- **cookie-parser** (^1.4.6) - Cookie parsing
- **cors** (^2.8.5) - Cross-origin resource sharing
- **dotenv** (^16.3.1) - Environment variables
- **multer** (^2.0.2) - File upload handling
- **nodemailer** (^7.0.10) - Email notifications
- **nodemon** (^3.0.1) - Development server (dev dependency)

### Step 3: Verify Installation
```bash
# Check if node_modules folder exists
ls node_modules  # macOS/Linux
dir node_modules  # Windows
```

## ⚙️ Configuration

### Step 1: Create Environment File

Create a `.env` file in the `backend` directory:

```bash
cd backend
# Create .env file (copy from template below)
```

### Step 2: Configure Environment Variables

Create `backend/.env` with the following content:

```env
# Server Configuration
PORT=3000

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/seminar_hall_booking

# JWT Secret Key (Change this in production!)
JWT_SECRET=your-secret-key-here

# Email Configuration (Optional - for booking notifications)
# Uncomment and fill in your email credentials to enable email notifications
# For Gmail: Use App Password (not regular password) - https://myaccount.google.com/apppasswords
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=your-email@gmail.com
```

**Important Notes:**
- Change `JWT_SECRET` to a strong random string in production
- Email configuration is optional - system works without it
- For Gmail, you need to generate an App Password (see [Email Setup Guide](backend/EMAIL_SETUP.md))

## 🗄️ Database Setup

### Step 1: Start MongoDB Service

**Windows:**
```bash
# MongoDB should start automatically as a service
# Or start manually:
net start MongoDB
```

**macOS (using Homebrew):**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
# Or
sudo service mongod start
```

### Step 2: Verify MongoDB is Running
```bash
# Check MongoDB status
mongosh  # Opens MongoDB shell
# Or
mongo    # Older versions
```

### Step 3: Seed Admin User

Run the seed script to create the default admin account:

```bash
cd backend
npm run seed
```

This will create:
- **Email**: admin@example.com
- **Password**: admin123
- **Role**: admin

**Note**: If admin already exists, the script will skip creation.

## 🚀 Running the Application

### Step 1: Start MongoDB (if not already running)
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
# or
brew services start mongodb-community
```

### Step 2: Start the Backend Server

**Development Mode (with auto-reload):**
```bash
cd backend
npm run dev
```

**Production Mode:**
```bash
cd backend
npm start
```

You should see:
```
✅ Server running on http://localhost:3000
✅ MongoDB connected successfully
```

### Step 3: Access the Application

Open your web browser and navigate to:
```
http://localhost:3000
```

## 🔐 Default Credentials

### Admin Account
- **URL**: http://localhost:3000/html/login.html
- **Email**: admin@example.com
- **Password**: admin123
- **Access**: Admin Dashboard (Halls, Departments, Booking Requests)

### HOD Account
- HOD accounts are created by Admin through the Department Management page
- Each department has its own HOD with unique credentials
- **Access**: Department Dashboard (Book Hall, Booking History, Settings)

## 📁 Project Structure

```
shbs1/
├── backend/
│   ├── models/          # MongoDB models (User, Hall, Department, Booking)
│   ├── routes/          # API routes (auth, halls, departments, bookings)
│   ├── utils/           # Utility functions (emailService)
│   ├── .env             # Environment variables (create this)
│   ├── package.json     # Backend dependencies
│   ├── server.js        # Main server file
│   └── seed.js          # Database seeding script
│
├── frontend/
│   ├── html/            # HTML pages
│   │   ├── admin/       # Admin panel pages
│   │   ├── dept/        # Department (HOD) panel pages
│   │   ├── home.html    # Landing page
│   │   └── login.html   # Login page
│   ├── css/             # Stylesheets
│   ├── js/              # JavaScript files
│   ├── assets/          # Images and uploads
│   │   └── uploads/     # Hall images
│   └── script.js        # Main frontend script
│
└── README.md            # This file
```

## ✨ Features

### Admin Features:
- ✅ Dashboard with statistics
- ✅ Hall Management (Create, Read, Update, Delete)
- ✅ Department Management (Create, Read, Update, Delete)
- ✅ Booking Request Management (Approve, Reject, Edit)
- ✅ View all bookings and booking history

### HOD (Head of Department) Features:
- ✅ Dashboard with booking statistics
- ✅ View all halls with availability status
- ✅ Book halls for specific dates and times
- ✅ View booking history and status
- ✅ Edit profile and change password

### System Features:
- ✅ Role-based authentication (JWT)
- ✅ Email notifications for booking status changes
- ✅ Image upload for halls
- ✅ Booking conflict detection
- ✅ Responsive design

## 🐛 Troubleshooting

### Issue: MongoDB connection error
**Solution:**
- Ensure MongoDB service is running
- Check `MONGODB_URI` in `.env` file
- Verify MongoDB is installed correctly

### Issue: Port 3000 already in use
**Solution:**
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:3000 | xargs kill -9
```

Or change `PORT` in `.env` file.

### Issue: npm install fails
**Solution:**
- Clear npm cache: `npm cache clean --force`
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again
- Ensure Node.js version is 16.x or higher

### Issue: Email not sending
**Solution:**
- Check email credentials in `.env`
- For Gmail, use App Password (not regular password)
- Verify SMTP settings are correct
- System works without email - it's optional

### Issue: Cannot access pages
**Solution:**
- Ensure backend server is running
- Check browser console for errors
- Verify all routes in `backend/server.js`
- Clear browser cache

### Issue: Images not displaying
**Solution:**
- Check `frontend/assets/uploads/` folder exists
- Verify image paths in database
- Check file permissions

## 📝 Additional Notes

- **Development**: Use `npm run dev` for auto-reload during development
- **Production**: Change `JWT_SECRET` to a strong random string
- **Email**: Email notifications are optional - configure in `.env`
- **Database**: MongoDB runs locally by default
- **Security**: Never commit `.env` file to version control

## 📞 Support

For issues or questions:
1. Check the [Troubleshooting](#troubleshooting) section
2. Review server console logs
3. Check browser console for frontend errors
4. Verify all prerequisites are installed correctly

## 📄 License

ISC

---

**Happy Coding! 🚀**

