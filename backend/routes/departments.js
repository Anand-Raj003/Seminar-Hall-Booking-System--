const express = require('express');
const router = express.Router();
const Department = require('../models/Department');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware to verify admin token
const verifyAdmin = async (req, res, next) => {
  try {
    const token = req.cookies.authToken || req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user || user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin only.'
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

// GET all departments (Admin only)
router.get('/', verifyAdmin, async (req, res) => {
  try {
    const departments = await Department.find().sort({ createdAt: -1 });
    
    res.json({
      success: true,
      departments: departments
    });
  } catch (error) {
    console.error('Error fetching departments:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch departments'
    });
  }
});

// GET single department by ID with HOD information
router.get('/:id', verifyAdmin, async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    // Find HOD user for this department
    const hodUser = await User.findOne({ 
      role: 'hod', 
      department: department.name 
    });

    res.json({
      success: true,
      department: department,
      hod: hodUser ? {
        id: hodUser._id,
        name: hodUser.name,
        email: hodUser.email
      } : null
    });
  } catch (error) {
    console.error('Error fetching department:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch department'
    });
  }
});

// CREATE department with HOD user (Admin only)
router.post('/create-with-hod', verifyAdmin, async (req, res) => {
  try {
    const { deptName, hodName, hodEmail, hodPassword } = req.body;

    // Validation
    if (!deptName || !deptName.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Department name is required'
      });
    }

    if (!hodName || !hodName.trim()) {
      return res.status(400).json({
        success: false,
        message: 'HOD name is required'
      });
    }

    if (!hodEmail || !hodEmail.trim()) {
      return res.status(400).json({
        success: false,
        message: 'HOD email is required'
      });
    }

    if (!hodPassword || hodPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    // Check if department with this name already exists
    const existingDept = await Department.findOne({ name: deptName.trim() });
    if (existingDept) {
      return res.status(400).json({
        success: false,
        message: 'Department with this name already exists'
      });
    }

    // Check if user with this email already exists
    const existingUser = await User.findOne({ email: hodEmail.trim().toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Generate department code from name (first 2-3 letters of each word)
    const generateCode = (name) => {
      const words = name.trim().split(/\s+/);
      if (words.length === 1) {
        return words[0].substring(0, 3).toUpperCase();
      }
      return words.map(word => word.substring(0, 2)).join('').toUpperCase().substring(0, 6);
    };

    let deptCode = generateCode(deptName);

    // Check if department code already exists
    const existingCode = await Department.findOne({ code: deptCode });
    if (existingCode) {
      // If code exists, append a number
      let counter = 1;
      let newCode = deptCode + counter;
      while (await Department.findOne({ code: newCode })) {
        counter++;
        newCode = deptCode + counter;
      }
      deptCode = newCode;
    }

    // Create department
    const department = new Department({
      name: deptName.trim(),
      code: deptCode,
      description: ''
    });

    await department.save();

    // Create HOD user
    const hodUser = new User({
      name: hodName.trim(),
      email: hodEmail.trim().toLowerCase(),
      password: hodPassword,
      role: 'hod',
      department: deptName.trim()
    });

    await hodUser.save();

    res.status(201).json({
      success: true,
      message: 'Department and HOD created successfully',
      department: department,
      hod: {
        id: hodUser._id,
        name: hodUser.name,
        email: hodUser.email
      }
    });
  } catch (error) {
    console.error('Error creating department with HOD:', error);
    
    // If department was created but HOD creation failed, delete the department
    if (error.name === 'ValidationError' && error.message.includes('email')) {
      // Try to find and delete the department if it was created
      try {
        const dept = await Department.findOne({ name: req.body.deptName?.trim() });
        if (dept) {
          await Department.findByIdAndDelete(dept._id);
        }
      } catch (deleteError) {
        console.error('Error cleaning up department:', deleteError);
      }
    }
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message || 'Validation error'
      });
    }

    if (error.code === 11000) {
      // Duplicate key error
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({
        success: false,
        message: `${field === 'email' ? 'Email' : 'Department'} already exists`
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to create department. Please try again.'
    });
  }
});

// CREATE department (Admin only)
router.post('/', verifyAdmin, async (req, res) => {
  try {
    const { name, code, description } = req.body;

    // Validation
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Department name is required'
      });
    }

    if (!code || !code.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Department code is required'
      });
    }

    // Check for duplicate name
    const existingName = await Department.findOne({ name: name.trim() });
    if (existingName) {
      return res.status(400).json({
        success: false,
        message: 'Department with this name already exists'
      });
    }

    // Check for duplicate code
    const existingCode = await Department.findOne({ code: code.trim().toUpperCase() });
    if (existingCode) {
      return res.status(400).json({
        success: false,
        message: 'Department with this code already exists'
      });
    }

    // Create new department
    const department = new Department({
      name: name.trim(),
      code: code.trim().toUpperCase(),
      description: description ? description.trim() : ''
    });

    await department.save();

    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      department: department
    });
  } catch (error) {
    console.error('Error creating department:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message || 'Validation error'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to create department. Please try again.'
    });
  }
});

// UPDATE department with HOD (Admin only)
router.put('/:id', verifyAdmin, async (req, res) => {
  try {
    const { deptName, hodName, hodEmail, hodPassword } = req.body;

    const department = await Department.findById(req.params.id);
    
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    // Validation
    if (!deptName || !deptName.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Department name is required'
      });
    }

    if (!hodName || !hodName.trim()) {
      return res.status(400).json({
        success: false,
        message: 'HOD name is required'
      });
    }

    if (!hodEmail || !hodEmail.trim()) {
      return res.status(400).json({
        success: false,
        message: 'HOD email is required'
      });
    }

    // Check if department name is being changed and if new name already exists
    if (deptName.trim() !== department.name) {
      const existingName = await Department.findOne({ name: deptName.trim() });
      if (existingName) {
        return res.status(400).json({
          success: false,
          message: 'Department with this name already exists'
        });
      }
    }

    // Find existing HOD user for this department
    const existingHod = await User.findOne({ 
      role: 'hod', 
      department: department.name 
    });

    // Check if email is being changed and if new email already exists
    if (existingHod && hodEmail.trim().toLowerCase() !== existingHod.email) {
      const existingUser = await User.findOne({ email: hodEmail.trim().toLowerCase() });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User with this email already exists'
        });
      }
    }

    // Update department
    const oldDeptName = department.name;
    department.name = deptName.trim();
    await department.save();

    // Update or create HOD user
    if (existingHod) {
      // Update existing HOD
      existingHod.name = hodName.trim();
      existingHod.email = hodEmail.trim().toLowerCase();
      existingHod.department = deptName.trim(); // Update department reference
      
      // Only update password if provided
      if (hodPassword && hodPassword.length >= 6) {
        existingHod.password = hodPassword;
      }
      
      await existingHod.save();
    } else {
      // Create new HOD if doesn't exist
      if (!hodPassword || hodPassword.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Password is required and must be at least 6 characters long'
        });
      }

      const newHod = new User({
        name: hodName.trim(),
        email: hodEmail.trim().toLowerCase(),
        password: hodPassword,
        role: 'hod',
        department: deptName.trim()
      });
      await newHod.save();
    }

    res.json({
      success: true,
      message: 'Department and HOD updated successfully',
      department: department
    });
  } catch (error) {
    console.error('Error updating department:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message || 'Validation error'
      });
    }

    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({
        success: false,
        message: `${field === 'email' ? 'Email' : 'Department'} already exists`
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to update department'
    });
  }
});

// DELETE department (Admin only)
router.delete('/:id', verifyAdmin, async (req, res) => {
  try {
    const department = await Department.findByIdAndDelete(req.params.id);
    
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    res.json({
      success: true,
      message: 'Department deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting department:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete department'
    });
  }
});

module.exports = router;

