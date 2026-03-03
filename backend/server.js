const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const hallRoutes = require('./routes/halls');
const departmentRoutes = require('./routes/departments');
const bookingRoutes = require('./routes/bookings');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // Allow all localhost origins for development
    if (origin.startsWith('http://localhost') || origin.startsWith('http://127.0.0.1')) {
      return callback(null, true);
    }
    
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Request logging middleware for API routes - MUST come before routes
app.use('/api', (req, res, next) => {
  console.log(`📡 ${req.method} ${req.path}`);
  console.log(`📡 Full URL: ${req.protocol}://${req.get('host')}${req.originalUrl}`);
  console.log(`📡 Original URL: ${req.originalUrl}`);
  console.log(`📡 Base URL: ${req.baseUrl}`);
  next();
});

// API Routes - MUST come before static file serving
app.use('/api/auth', authRoutes);
app.use('/api/halls', hallRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/bookings', bookingRoutes);

// Log all registered routes for debugging (after server starts)
setTimeout(() => {
  console.log('\n📋 Registered booking routes:');
  bookingRoutes.stack.forEach((r) => {
    if (r.route) {
      const methods = Object.keys(r.route.methods).map(m => m.toUpperCase()).join(', ');
      console.log(`   ${methods.padEnd(10)} /api/bookings${r.route.path}`);
    } else if (r.name === 'router') {
      // This is a nested router
      console.log(`   [Nested Router]`);
    }
  });
  console.log('');
}, 100);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Serve HTML files
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/html/home.html'));
});

app.get('/home.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/html/home.html'));
});

app.get('/login.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/html/login.html'));
});

// Admin dashboard route
app.get('/html/admin/admin-dashboard.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/html/admin/admin-dashboard.html'));
});

// Admin halls route
app.get('/html/admin/halls.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/html/admin/halls.html'));
});

// Admin create hall route
app.get('/html/admin/create-hall.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/html/admin/create-hall.html'));
});

// Admin department route
app.get('/html/admin/department.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/html/admin/department.html'));
});

// Admin create department route
app.get('/html/admin/create-department.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/html/admin/create-department.html'));
});

// Department dashboard route
app.get('/html/dept/dept-dashboard.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/html/dept/dept-dashboard.html'));
});

// Department book hall route
app.get('/html/dept/book-hall.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/html/dept/book-hall.html'));
});

// Department settings route
app.get('/html/dept/settings.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/html/dept/settings.html'));
});

// Department booking history route
app.get('/html/dept/booking-history.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/html/dept/booking-history.html'));
});

// Admin booking request route
app.get('/html/admin/booking-request.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/html/admin/booking-request.html'));
});

// Admin booking history route
app.get('/html/admin/booking-history.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/html/admin/booking-history.html'));
});

// Admin settings route
app.get('/html/admin/settings.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/html/admin/settings.html'));
});

// 404 handler for API routes - MUST come after API routes but BEFORE static files
// This catches any API requests that don't match a route and returns JSON
app.use('/api', (req, res) => {
  console.log('⚠️ API route not found:', req.method, req.path);
  console.log('⚠️ Original URL:', req.originalUrl);
  res.status(404).json({
    success: false,
    message: 'API endpoint not found',
    path: req.path,
    method: req.method,
    originalUrl: req.originalUrl
  });
});

// Serve static files from frontend directory - AFTER API routes and 404 handler
app.use(express.static(path.join(__dirname, '../frontend')));

// Serve uploaded files from new location
app.use('/assets/uploads', express.static(path.join(__dirname, '../frontend/assets/uploads')));

// Backward compatibility: serve old /uploads paths from new location
app.use('/uploads', express.static(path.join(__dirname, '../frontend/assets/uploads')));

// Error handler middleware - always return JSON for API routes
app.use((err, req, res, next) => {
  console.error('❌ Express error handler triggered:', err);
  console.error('Request path:', req.path);
  console.error('Request method:', req.method);
  
  // If this is an API route, return JSON
  if (req.path && req.path.startsWith('/api/')) {
    console.error('API Error:', err);
    res.status(err.status || 500).json({
      success: false,
      message: err.message || 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
  } else {
    // For non-API routes, use default error handling
    console.error('Non-API error, passing to next handler');
    next(err);
  }
});

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/seminar_hall_booking';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('✅ MongoDB connected successfully');
  console.log(`📦 Database: ${MONGODB_URI}`);
  
  // Start server only after MongoDB connection is successful
  app.listen(PORT, () => {
    console.log('\n' + '='.repeat(60));
    console.log('✅ Backend running successfully');
    console.log('✅ MongoDB connected successfully');
    console.log('='.repeat(60));
    console.log(`\n📡 Backend API: http://localhost:${PORT}/api`);
    console.log(`🌐 Frontend URL: http://localhost:${PORT}/html/home.html`);
    console.log(`🏠 Home Page: http://localhost:${PORT}/`);
    console.log(`🔐 Login Page: http://localhost:${PORT}/login.html`);
    console.log(`\n📚 Available Collections:`);
    console.log(`   - users`);
    console.log(`   - halls`);
    console.log(`   - departments`);
    console.log(`   - bookings`);
    console.log('\n' + '='.repeat(60) + '\n');
  });
})
.catch((error) => {
  console.error('❌ MongoDB connection error:', error);
  console.error('Please make sure MongoDB is running on localhost:27017');
  console.error('To start MongoDB:');
  console.error('  Windows: net start MongoDB');
  console.error('  Mac/Linux: sudo systemctl start mongod');
  process.exit(1);
});

