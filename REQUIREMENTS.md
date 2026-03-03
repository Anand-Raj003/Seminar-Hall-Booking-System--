# System Requirements & Prerequisites

## 📋 Minimum System Requirements

### Operating System
- **Windows**: Windows 10 or higher
- **macOS**: macOS 10.15 (Catalina) or higher
- **Linux**: Ubuntu 18.04+ / Debian 10+ / CentOS 7+ / Fedora 30+

### Hardware
- **RAM**: 4GB minimum (8GB recommended)
- **Storage**: 500MB free space
- **Processor**: Any modern processor (Intel/AMD)

### Software
- **Node.js**: Version 16.x or higher (LTS recommended)
- **MongoDB**: Version 5.0 or higher
- **npm**: Comes with Node.js (version 8.x or higher)

---

## 📦 Required Software Installation

### 1. Node.js Installation

**Download**: https://nodejs.org/

**Recommended Version**: Node.js 18.x LTS or 20.x LTS

**Installation Steps:**
1. Download the installer for your operating system
2. Run the installer
3. Follow the installation wizard
4. Verify installation:
   ```bash
   node --version
   npm --version
   ```

**Expected Output:**
```
v18.17.0  (or higher)
9.6.7     (or higher)
```

---

### 2. MongoDB Installation

**Download**: https://www.mongodb.com/try/download/community

**Installation Guides:**
- **Windows**: https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-windows/
- **macOS**: https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-os-x/
- **Linux**: https://www.mongodb.com/docs/manual/administration/install-on-linux/

**Verify Installation:**
```bash
mongod --version
```

**Start MongoDB Service:**

**Windows:**
```bash
# MongoDB usually starts automatically as a Windows service
# To start manually:
net start MongoDB
```

**macOS (Homebrew):**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
# Or
sudo service mongod start
```

---

## 📚 NPM Packages (Auto-Installed)

When you run `npm install` in the `backend` directory, the following packages will be automatically installed:

### Production Dependencies:

| Package | Version | Purpose |
|---------|---------|---------|
| `express` | ^4.18.2 | Web framework for Node.js |
| `mongoose` | ^7.5.0 | MongoDB object modeling |
| `jsonwebtoken` | ^9.0.2 | JWT authentication tokens |
| `bcryptjs` | ^2.4.3 | Password hashing |
| `cookie-parser` | ^1.4.6 | Parse HTTP cookies |
| `cors` | ^2.8.5 | Enable CORS |
| `dotenv` | ^16.3.1 | Load environment variables |
| `multer` | ^2.0.2 | Handle file uploads |
| `nodemailer` | ^7.0.10 | Send email notifications |

### Development Dependencies:

| Package | Version | Purpose |
|---------|---------|---------|
| `nodemon` | ^3.0.1 | Auto-reload server during development |

**Total Package Size**: ~50-100 MB (after installation)

---

## 🔧 Configuration Requirements

### Environment Variables

Create a `.env` file in the `backend` directory with:

**Required:**
- `PORT` - Server port (default: 3000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens

**Optional:**
- `SMTP_HOST` - Email server host
- `SMTP_PORT` - Email server port
- `SMTP_USER` - Email username
- `SMTP_PASS` - Email password
- `EMAIL_FROM` - Sender email address

See `backend/.env.example` for template.

---

## 🌐 Network Requirements

### Ports Used:
- **3000** - Backend server (configurable via `.env`)
- **27017** - MongoDB (default, configurable)

### Firewall:
- Ensure port 3000 is not blocked (for local access)
- MongoDB runs on localhost by default (no external access needed)

---

## ✅ Pre-Installation Checklist

Before setting up the project, verify:

- [ ] Node.js installed (v16+)
- [ ] npm installed (comes with Node.js)
- [ ] MongoDB installed (v5.0+)
- [ ] MongoDB service running
- [ ] Port 3000 available
- [ ] Internet connection (for npm install)
- [ ] 500MB+ free disk space

---

## 🚀 Quick Verification

Run these commands to verify everything is ready:

```bash
# Check Node.js
node --version
# Should show: v16.x.x or higher

# Check npm
npm --version
# Should show: 8.x.x or higher

# Check MongoDB
mongod --version
# Should show: db version v5.x.x or higher

# Check if MongoDB is running
# Windows:
sc query MongoDB
# macOS/Linux:
sudo systemctl status mongod
```

---

## 📝 Additional Notes

1. **No Frontend Build Required**: This project uses vanilla HTML/CSS/JS, no build step needed
2. **No Database Migration**: MongoDB creates collections automatically
3. **Email is Optional**: System works without email configuration
4. **Development vs Production**: Use `npm run dev` for development, `npm start` for production

---

## 🆘 Troubleshooting Installation

### Node.js Issues:
- **Problem**: `node: command not found`
- **Solution**: Add Node.js to PATH or reinstall Node.js

### MongoDB Issues:
- **Problem**: `mongod: command not found`
- **Solution**: Add MongoDB bin directory to PATH

### Port Already in Use:
- **Problem**: Port 3000 already in use
- **Solution**: Change PORT in `.env` or kill the process using port 3000

### npm Install Fails:
- **Problem**: Network errors or permission errors
- **Solution**: 
  - Check internet connection
  - Run as administrator (Windows) or use sudo (Linux/macOS)
  - Clear npm cache: `npm cache clean --force`

---

For detailed setup instructions, see [README.md](README.md) or [SETUP_GUIDE.md](SETUP_GUIDE.md)

