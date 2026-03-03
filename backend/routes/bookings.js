const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
const Booking = require('../models/Booking');
const Hall = require('../models/Hall');
const User = require('../models/User');
const Department = require('../models/Department');
const { sendBookingStatusEmail } = require('../utils/emailService');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware to verify authentication
const verifyAuth = async (req, res, next) => {
  try {
    console.log('🔐 verifyAuth middleware called for:', req.method, req.path);
    const token = req.cookies.authToken || req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      console.log('❌ No token provided');
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      console.log('❌ User not found for token');
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    req.user = {
      id: user._id,
      _id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      department: user.department
    };

    console.log('✅ Authentication successful for user:', user.email, 'role:', user.role);
    next();
  } catch (error) {
    console.error('❌ verifyAuth error:', error);
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }
    // Always return JSON, never HTML
    return res.status(401).json({
      success: false,
      message: 'Authentication failed',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Middleware to verify HOD role
const verifyHOD = async (req, res, next) => {
  if (req.user?.role !== 'hod') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. HOD role required.'
    });
  }
  next();
};

// Middleware to verify Admin role
const verifyAdmin = async (req, res, next) => {
  try {
    console.log('👮 verifyAdmin middleware called, user role:', req.user?.role);
    if (!req.user) {
      console.log('❌ No user in request');
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }
    if (req.user.role !== 'admin') {
      console.log('❌ User is not admin, role:', req.user.role);
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.'
      });
    }
    console.log('✅ Admin verification successful');
    next();
  } catch (error) {
    console.error('❌ verifyAdmin error:', error);
    // Always return JSON, never HTML
    return res.status(500).json({
      success: false,
      message: 'Admin verification failed',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// GET all bookings for the logged-in HOD
router.get('/my-bookings', verifyAuth, verifyHOD, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const bookings = await Booking.find({ user: userId })
      .populate('hall', 'name hallNo capacity imageUrl')
      .populate('department', 'name code')
      .sort({ bookingDate: -1, createdAt: -1 });

    res.json({
      success: true,
      bookings: bookings
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings'
    });
  }
});

// GET all bookings (Admin only)
router.get('/', verifyAuth, verifyAdmin, async (req, res) => {
  try {

    const bookings = await Booking.find()
      .populate('hall', 'name hallNo capacity imageUrl')
      .populate('user', 'name email')
      .populate('department', 'name code')
      .sort({ bookingDate: -1, createdAt: -1 });

    res.json({
      success: true,
      bookings: bookings
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings'
    });
  }
});

// Helper function to normalize image URLs (convert old /uploads/ paths to /assets/uploads/)
function normalizeImageUrl(imageUrl) {
  if (!imageUrl) return imageUrl;
  // Convert old /uploads/ paths to new /assets/uploads/ paths
  if (imageUrl.startsWith('/uploads/')) {
    return imageUrl.replace('/uploads/', '/assets/uploads/');
  }
  return imageUrl;
}

// GET halls with booking status (for HOD to see which halls are booked)
router.get('/halls-with-status', verifyAuth, async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    
    // Get all halls
    const allHalls = await Hall.find();
    
    // Get all approved bookings, sorted by booking date (most recent first)
    const approvedBookings = await Booking.find({ status: 'approved' })
      .populate('hall', '_id')
      .populate('user', '_id')
      .sort({ bookingDate: -1 });
    
    // Map halls with booking status
    // For each hall, find the most recent approved booking
    const hallsWithStatus = allHalls.map(hall => {
      const hallObj = hall.toObject();
      
      // Normalize image URL
      if (hallObj.imageUrl) {
        hallObj.imageUrl = normalizeImageUrl(hallObj.imageUrl);
      }
      
      // Find the most recent approved booking for this hall
      const hallBooking = approvedBookings.find(b => {
        const bookingHallId = b.hall?._id?.toString() || b.hall?.toString();
        return bookingHallId === hall._id.toString();
      });
      
      if (hallBooking) {
        const isBookedByCurrentUser = userId && (
          hallBooking.user?._id?.toString() === userId.toString() ||
          hallBooking.user?.toString() === userId.toString()
        );
        
        return {
          ...hallObj,
          bookingStatus: isBookedByCurrentUser ? 'booked-by-you' : 'booked-by-other',
          booking: {
            _id: hallBooking._id,
            bookingDate: hallBooking.bookingDate,
            startTime: hallBooking.startTime,
            endTime: hallBooking.endTime
          }
        };
      }
      
      // No approved booking found, check hall status
      return {
        ...hallObj,
        bookingStatus: hall.status === 'available' ? 'available' : 'maintenance'
      };
    });

    res.json({
      success: true,
      halls: hallsWithStatus
    });
  } catch (error) {
    console.error('Error fetching halls with status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch halls with booking status'
    });
  }
});

// GET available halls for a specific date
router.get('/available-halls', verifyAuth, async (req, res) => {
  try {
    const { date } = req.query;
    const userId = req.user?.id || req.user?._id;
    
    if (!date) {
      return res.status(400).json({
        success: false,
        message: 'Date is required'
      });
    }

    // Parse the date and set to start and end of day
    const bookingDate = new Date(date);
    const startOfDay = new Date(bookingDate);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(bookingDate);
    endOfDay.setHours(23, 59, 59, 999);
    
    // Get all halls
    const allHalls = await Hall.find();
    
    // Get bookings for the specified date
    const bookings = await Booking.find({
      bookingDate: {
        $gte: startOfDay,
        $lte: endOfDay
      },
      status: { $in: ['pending', 'approved'] }
    }).populate('hall', '_id name imageUrl').populate('user', '_id');

    // Map halls with booking status
    const hallsWithStatus = allHalls.map(hall => {
      const hallObj = hall.toObject();
      
      // Normalize image URL
      if (hallObj.imageUrl) {
        hallObj.imageUrl = normalizeImageUrl(hallObj.imageUrl);
      }
      
      const hallBooking = bookings.find(b => {
        const bookingHallId = b.hall?._id?.toString() || b.hall?.toString();
        return bookingHallId === hall._id.toString();
      });
      
      if (hallBooking) {
        const isBookedByCurrentUser = userId && (
          hallBooking.user?._id?.toString() === userId.toString() ||
          hallBooking.user?.toString() === userId.toString()
        );
        
        return {
          ...hallObj,
          bookingStatus: isBookedByCurrentUser ? 'booked-by-you' : 'booked-by-other',
          booking: {
            _id: hallBooking._id,
            bookingDate: hallBooking.bookingDate,
            startTime: hallBooking.startTime,
            endTime: hallBooking.endTime
          }
        };
      }
      
      // Check if hall is available (status is 'available' and not booked)
      if (hall.status === 'available') {
        return {
          ...hallObj,
          bookingStatus: 'available'
        };
      }
      
      return {
        ...hallObj,
        bookingStatus: 'maintenance'
      };
    });

    res.json({
      success: true,
      halls: hallsWithStatus,
      date: date
    });
  } catch (error) {
    console.error('Error fetching available halls:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch available halls'
    });
  }
});

// CREATE booking (HOD only)
router.post('/', verifyAuth, verifyHOD, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const { hallId, bookingDate, startTime, endTime, purpose } = req.body;

    // Validate required fields
    if (!hallId || !bookingDate || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: 'Hall, booking date, start time, and end time are required'
      });
    }

    // Get user and department
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.department) {
      return res.status(400).json({
        success: false,
        message: 'User department not found'
      });
    }

    // Find department by name to get ObjectId
    const department = await Department.findOne({ name: user.department });
    if (!department) {
      return res.status(400).json({
        success: false,
        message: 'Department not found in database'
      });
    }

    // Check if hall exists and is available
    const hall = await Hall.findById(hallId);
    if (!hall) {
      return res.status(404).json({
        success: false,
        message: 'Hall not found'
      });
    }

    if (hall.status !== 'available') {
      return res.status(400).json({
        success: false,
        message: 'Hall is not available for booking'
      });
    }

    // Check for conflicting bookings (overlapping time slots)
    const bookingDateObj = new Date(bookingDate);
    const startOfDay = new Date(bookingDateObj);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(bookingDateObj);
    endOfDay.setHours(23, 59, 59, 999);
    
    // Find bookings that overlap with the requested time slot
    const conflictingBooking = await Booking.findOne({
      hall: hallId,
      bookingDate: {
        $gte: startOfDay,
        $lte: endOfDay
      },
      $or: [
        {
          // New booking starts during existing booking
          startTime: { $lte: startTime },
          endTime: { $gt: startTime }
        },
        {
          // New booking ends during existing booking
          startTime: { $lt: endTime },
          endTime: { $gte: endTime }
        },
        {
          // New booking completely contains existing booking
          startTime: { $gte: startTime },
          endTime: { $lte: endTime }
        }
      ],
      status: { $in: ['pending', 'approved'] }
    });

    if (conflictingBooking) {
      return res.status(400).json({
        success: false,
        message: 'Hall is already booked for this date and time'
      });
    }

    // Create booking
    const booking = new Booking({
      hall: hallId,
      user: userId,
      department: department._id,
      bookingDate: bookingDate,
      startTime: startTime,
      endTime: endTime,
      purpose: purpose || '',
      status: 'pending'
    });

    await booking.save();

    // Populate references for response
    await booking.populate('hall', 'name hallNo capacity imageUrl');
    await booking.populate('department', 'name code');

    res.status(201).json({
      success: true,
      message: 'Booking request submitted successfully',
      booking: booking
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create booking'
    });
  }
});

// UPDATE booking status (Admin only)
router.put('/:id/status', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const { status, remarks } = req.body;

    if (!status || !['pending', 'approved', 'rejected', 'cancelled'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Valid status is required (pending, approved, rejected, or cancelled)'
      });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Store original status to check if it changed
    const originalStatus = booking.status;

    booking.status = status;
    if (remarks !== undefined) {
      booking.remarks = remarks;
    }

    await booking.save();

    await booking.populate('hall', 'name hallNo capacity');
    await booking.populate('user', 'name email');
    await booking.populate('department', 'name code');

    // Send email notification if status changed to approved or rejected
    if (originalStatus !== status && (status === 'approved' || status === 'rejected' || status === 'pending')) {
      const adminName = req.user?.name || 'Admin';
      // Send email asynchronously (don't wait for it)
      sendBookingStatusEmail(booking, status, adminName).catch(err => {
        console.error('Failed to send email notification:', err);
      });
    }

    res.json({
      success: true,
      message: `Booking ${status} successfully`,
      booking: booking
    });
  } catch (error) {
    console.error('Error updating booking status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update booking status'
    });
  }
});

// UPDATE booking details (Admin only) - allows editing date, time, purpose, status, remarks
// NOTE: This route must come AFTER /:id/status route to ensure proper route matching
router.put('/:id', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    console.log('🔵 PUT /:id route hit');
    console.log('🔵 Request params:', req.params);
    console.log('🔵 Request body:', req.body);
    console.log('🔵 Request user:', req.user);
    
    const { bookingDate, startTime, endTime, purpose, status, remarks } = req.body;
    
    console.log('📝 Updating booking:', req.params.id);
    console.log('📋 Update data:', { bookingDate, startTime, endTime, purpose, status, remarks });

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }
    
    console.log('📊 Current booking status:', booking.status);

    // Store original status before updating
    const originalStatus = booking.status;
    const newStatus = status && ['pending', 'approved', 'rejected', 'cancelled'].includes(status) ? status : booking.status;

    // Update fields if provided
    if (bookingDate) {
      booking.bookingDate = new Date(bookingDate);
    }
    if (startTime) {
      booking.startTime = startTime;
    }
    if (endTime) {
      booking.endTime = endTime;
    }
    if (purpose !== undefined) {
      booking.purpose = purpose;
    }
    if (status && ['pending', 'approved', 'rejected', 'cancelled'].includes(status)) {
      console.log(`🔄 Changing status from "${booking.status}" to "${status}"`);
      booking.status = status;
    } else if (status) {
      console.log('⚠️ Invalid status provided:', status);
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be one of: pending, approved, rejected, cancelled'
      });
    }
    if (remarks !== undefined) {
      booking.remarks = remarks;
    }
    
    console.log('✅ Booking updated, new status:', booking.status);

    // If date or time changed, or status changed to approved/pending, check for conflicts
    // Only check conflicts if the new status is approved or pending
    const dateOrTimeChanged = bookingDate || startTime || endTime;
    const statusChangedToActive = (status && ['approved', 'pending'].includes(status)) && originalStatus !== status;
    
    if ((dateOrTimeChanged || statusChangedToActive) && ['approved', 'pending'].includes(newStatus)) {
      const checkDate = bookingDate ? new Date(bookingDate) : booking.bookingDate;
      const checkStartTime = startTime || booking.startTime;
      const checkEndTime = endTime || booking.endTime;

      const startOfDay = new Date(checkDate);
      startOfDay.setHours(0, 0, 0, 0);
      
      const endOfDay = new Date(checkDate);
      endOfDay.setHours(23, 59, 59, 999);

      // Find conflicting bookings (excluding current booking)
      const conflictingBooking = await Booking.findOne({
        _id: { $ne: booking._id },
        hall: booking.hall,
        bookingDate: {
          $gte: startOfDay,
          $lte: endOfDay
        },
        status: { $in: ['pending', 'approved'] },
        $or: [
          {
            startTime: { $lte: checkStartTime },
            endTime: { $gt: checkStartTime }
          },
          {
            startTime: { $lt: checkEndTime },
            endTime: { $gte: checkEndTime }
          },
          {
            startTime: { $gte: checkStartTime },
            endTime: { $lte: checkEndTime }
          }
        ]
      });

      if (conflictingBooking) {
        return res.status(400).json({
          success: false,
          message: 'Time slot conflicts with another approved or pending booking'
        });
      }
    }

    await booking.save();

    await booking.populate('hall', 'name hallNo capacity imageUrl');
    await booking.populate('user', 'name email');
    await booking.populate('department', 'name code');

    console.log('✅ Booking saved successfully');

    // Send email notification if status changed to approved or rejected
    if (status && originalStatus !== status && (status === 'approved' || status === 'rejected' || status === 'pending')) {
      const adminName = req.user?.name || 'Admin';
      // Send email asynchronously (don't wait for it)
      sendBookingStatusEmail(booking, status, adminName).catch(err => {
        console.error('Failed to send email notification:', err);
      });
    }

    res.json({
      success: true,
      message: 'Booking updated successfully',
      booking: booking
    });
  } catch (error) {
    console.error('❌ Error updating booking:', error);
    console.error('Error stack:', error.stack);
    
    // Always return JSON, never HTML
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update booking',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Log routes when module loads (for debugging)
console.log('📦 Booking routes module loaded');
console.log('   Routes defined:', router.stack.length);

module.exports = router;

