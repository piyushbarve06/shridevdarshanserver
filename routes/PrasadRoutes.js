const express = require('express');
const router = express.Router();
const { prasadController } = require('../controller/PrasadController');

// ==========================================
// PRASAD ITEMS ROUTES
// ==========================================

// Get all Prasad items (with filters for pagination, search, active status)
router.get('/items', prasadController.getAllPrasad);

// Get Prasad item by ID
router.get('/items/:id', prasadController.getPrasadById);

// Create new Prasad item
router.post('/items', prasadController.createPrasad);

// Update Prasad item
router.put('/items/:id', prasadController.updatePrasad);

// Delete Prasad item
router.delete('/items/:id', prasadController.deletePrasad);

// Toggle Prasad item active/inactive status
router.patch('/items/:id/toggle', prasadController.togglePrasadActive);

// ==========================================
// PRASAD BOOKING ROUTES
// ==========================================

// Get all Prasad Bookings
router.get('/bookings', prasadController.getAllBookings);

router.post('/bookings', prasadController.createBooking);

// Get Prasad Booking by ID
router.get('/bookings/:id', prasadController.getBookingById);

// Update Prasad Booking Status
router.patch('/bookings/:id/status', prasadController.updateBookingStatus);

module.exports = router;