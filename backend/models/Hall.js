const mongoose = require('mongoose');

const hallSchema = new mongoose.Schema({
  hallNo: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  capacity: {
    type: Number,
    required: true,
    min: 1
  },
  location: {
    type: String,
    trim: true,
    default: ''
  },
  amenities: {
    type: [String],
    default: []
  },
  status: {
    type: String,
    enum: ['available', 'booked', 'maintenance'],
    default: 'available'
  },
  imageUrl: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Create model - MongoDB will create a collection named "halls" (pluralized automatically)
const Hall = mongoose.model('Hall', hallSchema);

// Explicitly set collection name to "halls" (optional, but makes it clear)
// The collection in MongoDB will be: seminar_hall_booking.halls

module.exports = Hall;

