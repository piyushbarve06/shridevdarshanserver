const express = require('express');
const router = express.Router();
const {
  createBooking,
  getAllBookings,
  getBookingById,
  updateBookingStatus,
  updateBooking,
  deleteBooking,
  getBookingsByMobile,
  getBookingStats
} = require('../controller/PujaBookingController');

// Create a new booking
router.post('/bookings', createBooking);

// Get all bookings with pagination and filters
router.get('/bookings', getAllBookings);

// Get booking statistics
router.get('/bookings/stats', getBookingStats);

// Get bookings by mobile number
router.get('/bookings/mobile/:mobileNumber', getBookingsByMobile);

// Get booking by ID
router.get('/bookings/:id', getBookingById);

// Update booking status
router.patch('/bookings/:id/status', updateBookingStatus);

// Update booking details
router.put('/bookings/:id', updateBooking);

// Delete booking (soft delete)
router.delete('/bookings/:id', deleteBooking);

module.exports = router;