# Project Sharing Checklist

## 📦 Files to Share

When sharing this project, include the following:

### ✅ Must Include:
- [ ] Entire project folder (`shbs1/`)
- [ ] `README.md` - Main documentation
- [ ] `SETUP_GUIDE.md` - Quick setup guide
- [ ] `REQUIREMENTS.md` - System requirements
- [ ] `backend/.env.example` - Environment template (if exists)

### ❌ Do NOT Include:
- [ ] `backend/.env` - Contains sensitive data (passwords, secrets)
- [ ] `backend/node_modules/` - Can be regenerated with `npm install`
- [ ] `frontend/assets/uploads/` - User-uploaded files (optional, can be included if needed)

---

## 📋 What the Recipient Needs

### 1. Software to Install:
- **Node.js** (v16+) - https://nodejs.org/
- **MongoDB** (v5.0+) - https://www.mongodb.com/try/download/community

### 2. Steps to Follow:
1. Install Node.js and MongoDB
2. Copy the project folder
3. Run `npm install` in `backend/` directory
4. Create `.env` file in `backend/` (copy from `.env.example` or use template)
5. Run `npm run seed` to create admin user
6. Run `npm start` to start the server
7. Open http://localhost:3000

### 3. Default Login:
- **Email**: admin@example.com
- **Password**: admin123

---

## 📝 Quick Instructions to Share

Copy and paste this to share with the recipient:

```
SEMINAR HALL BOOKING SYSTEM - SETUP INSTRUCTIONS

1. INSTALL PREREQUISITES:
   - Node.js: https://nodejs.org/ (v16+)
   - MongoDB: https://www.mongodb.com/try/download/community (v5.0+)

2. SETUP PROJECT:
   - Extract the project folder
   - Open terminal/command prompt
   - Navigate to backend folder: cd backend
   - Install dependencies: npm install
   - Create .env file (see backend/.env.example or README.md)
   - Seed database: npm run seed
   - Start server: npm start

3. ACCESS APPLICATION:
   - Open browser: http://localhost:3000
   - Login with: admin@example.com / admin123

4. DOCUMENTATION:
   - README.md - Full documentation
   - SETUP_GUIDE.md - Quick setup guide
   - REQUIREMENTS.md - System requirements

For detailed instructions, see README.md
```

---

## 🔐 Security Notes

Before sharing:
- [ ] Remove any sensitive data from `.env` file
- [ ] Remove `backend/.env` from the shared folder
- [ ] Ensure `JWT_SECRET` in documentation is a placeholder
- [ ] Remove any real email credentials if present
- [ ] Check for any hardcoded passwords in code

---

## 📦 Project Size

**Without node_modules:**
- ~5-10 MB (source code only)

**With node_modules:**
- ~100-150 MB (includes all dependencies)

**Recommendation**: Share without `node_modules` - recipient can run `npm install`

---

## ✅ Verification

Before sharing, verify:
- [ ] Project runs on your machine
- [ ] All documentation files are included
- [ ] `.env` file is NOT included
- [ ] Default credentials work
- [ ] README.md is clear and complete

---

## 🚀 Alternative: Git Repository

If using Git:
```bash
# Create .gitignore (if not exists)
echo "node_modules/" >> .gitignore
echo "backend/.env" >> .gitignore
echo "frontend/assets/uploads/*" >> .gitignore
echo "!frontend/assets/uploads/.gitkeep" >> .gitignore

# Commit and push
git add .
git commit -m "Initial commit"
git push
```

---

**Ready to Share! 🎉**

