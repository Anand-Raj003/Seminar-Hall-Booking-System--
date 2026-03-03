const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken');
const Hall = require('../models/Hall');
const User = require('../models/User');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Helper function to normalize image URLs (convert old /uploads/ paths to /assets/uploads/)
function normalizeImageUrl(imageUrl) {
  if (!imageUrl) return imageUrl;
  // Convert old /uploads/ paths to new /assets/uploads/ paths
  if (imageUrl.startsWith('/uploads/')) {
    return imageUrl.replace('/uploads/', '/assets/uploads/');
  }
  return imageUrl;
}

// Helper function to normalize hall object image URLs
function normalizeHall(hall) {
  if (!hall) return hall;
  const hallObj = hall.toObject ? hall.toObject() : { ...hall };
  if (hallObj.imageUrl) {
    hallObj.imageUrl = normalizeImageUrl(hallObj.imageUrl);
  }
  return hallObj;
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../../frontend/assets/uploads/halls');
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename: timestamp-random-originalname
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'hall-' + uniqueSuffix + ext);
  }
});

// File filter - only accept images
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Middleware to verify admin authentication
const verifyAdmin = async (req, res, next) => {
  try {
    const token = req.cookies.authToken || req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }
    
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user || user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }
    
    req.user = {
      id: user._id,
      _id: user._id,
      email: user.email,
      name: user.name,
      role: user.role
    };
    
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Authentication failed'
    });
  }
};

// GET all halls from database
router.get('/', async (req, res) => {
  try {
    // Fetch all halls from MongoDB collection "halls"
    const halls = await Hall.find().sort({ createdAt: -1 });
    
    console.log(`📊 Fetched ${halls.length} halls from database`);
    
    // Normalize image URLs for all halls
    const normalizedHalls = halls.map(hall => normalizeHall(hall));
    
    res.json({
      success: true,
      halls: normalizedHalls
    });
  } catch (error) {
    console.error('Error fetching halls from database:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch halls from database'
    });
  }
});

// GET single hall by ID
router.get('/:id', async (req, res) => {
  try {
    const hall = await Hall.findById(req.params.id);
    
    if (!hall) {
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(404).json({
        success: false,
        message: 'Hall not found'
      });
    }
    
    // Normalize image URL
    const normalizedHall = normalizeHall(hall);
    
    res.json({
      success: true,
      hall: normalizedHall
    });
  } catch (error) {
    console.error('Error fetching hall:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch hall'
    });
  }
});

// CREATE hall (Admin only) with file upload
// Note: upload.single must come before verifyAdmin to handle file upload first
router.post('/', verifyAdmin, upload.single('image'), async (req, res) => {
  try {
    console.log('📥 Received hall creation request');
    console.log('📋 Form data:', req.body);
    console.log('📷 File:', req.file ? req.file.filename : 'No file');
    console.log('👤 User:', req.user ? req.user.email : 'No user');
    
    const { hallNo, name, capacity, amenities, status } = req.body;

    // Validate required fields
    if (!hallNo || !name || !capacity) {
      // Delete uploaded file if validation fails
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({
        success: false,
        message: 'Hall No, Name and capacity are required'
      });
    }

    // Check if image file is uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Hall image is required'
      });
    }

    // Check if hall with same hallNo or name already exists
    const existingHall = await Hall.findOne({ 
      $or: [
        { hallNo: hallNo.trim().toUpperCase() },
        { name: name.trim() }
      ]
    });
    if (existingHall) {
      // Delete uploaded file if hall already exists
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({
        success: false,
        message: existingHall.hallNo === hallNo.trim().toUpperCase() 
          ? 'Hall with this number already exists' 
          : 'Hall with this name already exists'
      });
    }

    // Generate image URL (relative to frontend)
    const imageUrl = `/assets/uploads/halls/${req.file.filename}`;

    const hall = new Hall({
      hallNo: hallNo.trim().toUpperCase(),
      name: name.trim(),
      capacity: parseInt(capacity),
      amenities: amenities || [],
      status: status || 'available',
      imageUrl: imageUrl
    });

    // Save hall to MongoDB database (collection: halls)
    await hall.save();
    
    console.log('✅ Hall saved to database:', {
      hallNo: hall.hallNo,
      name: hall.name,
      capacity: hall.capacity,
      status: hall.status,
      imageUrl: hall.imageUrl
    });

    console.log('✅ Hall created and saved successfully');
    
    // Normalize image URL before sending response
    const normalizedHall = normalizeHall(hall);
    
    res.status(201).json({
      success: true,
      message: 'Hall created successfully and saved to database',
      hall: normalizedHall
    });
  } catch (error) {
    console.error('❌ Error creating hall:', error);
    console.error('Error stack:', error.stack);
    
    // Delete uploaded file if error occurs
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
        console.log('🗑️ Deleted uploaded file due to error');
      } catch (unlinkError) {
        console.error('Error deleting file:', unlinkError);
      }
    }
    
    // Handle multer errors
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'File size too large. Maximum size is 5MB.'
        });
      }
      return res.status(400).json({
        success: false,
        message: `File upload error: ${error.message}`
      });
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message || 'Validation error'
      });
    }
    
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create hall. Please try again.'
    });
  }
});

// Error handling middleware for multer errors (must be after routes)
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Maximum size is 5MB.'
      });
    }
    return res.status(400).json({
      success: false,
      message: `File upload error: ${error.message}`
    });
  }
  next(error);
});

// UPDATE hall (Admin only)
router.put('/:id', verifyAdmin, upload.single('image'), async (req, res) => {
  try {
    const { hallNo, name, capacity, status } = req.body;

    const hall = await Hall.findById(req.params.id);
    
    if (!hall) {
      return res.status(404).json({
        success: false,
        message: 'Hall not found'
      });
    }

    // Check if hall number is being changed and if new hall number already exists
    if (hallNo && hallNo.trim().toUpperCase() !== hall.hallNo) {
      const existingHallNo = await Hall.findOne({ hallNo: hallNo.trim().toUpperCase() });
      if (existingHallNo) {
        if (req.file && fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
        return res.status(400).json({
          success: false,
          message: 'Hall with this number already exists'
        });
      }
    }

    // Check if name is being changed and if new name already exists
    if (name && name.trim() !== hall.name) {
      const existingHall = await Hall.findOne({ name: name.trim() });
      if (existingHall) {
        if (req.file && fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
        return res.status(400).json({
          success: false,
          message: 'Hall with this name already exists'
        });
      }
    }

    // Update fields
    if (hallNo) hall.hallNo = hallNo.trim().toUpperCase();
    if (name) hall.name = name.trim();
    if (capacity) hall.capacity = parseInt(capacity);
    if (status) hall.status = status;

    if (req.file) {
      const imageUrl = `/assets/uploads/halls/${req.file.filename}`;
      hall.imageUrl = imageUrl;
    }

    await hall.save();

    // Normalize image URL before sending response
    const normalizedHall = normalizeHall(hall);

    res.json({
      success: true,
      message: 'Hall updated successfully',
      hall: normalizedHall
    });
  } catch (error) {
    console.error('Error updating hall:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update hall'
    });
  }
});

// DELETE hall (Admin only)
router.delete('/:id', verifyAdmin, async (req, res) => {
  try {
    const hall = await Hall.findByIdAndDelete(req.params.id);
    
    if (!hall) {
      return res.status(404).json({
        success: false,
        message: 'Hall not found'
      });
    }

    res.json({
      success: true,
      message: 'Hall deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting hall:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete hall'
    });
  }
});

module.exports = router;

