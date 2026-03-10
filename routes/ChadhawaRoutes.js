const express = require('express');
const router = express.Router();
const { chaddhawaCategoryController, chadhawaController } = require('../controller/ChadhawaController');
const chadhawaBookingController = require('../controller/ChadhawaBookingController');

// ==========================================
// BOOKING ROUTES
// ==========================================

// Get all bookings
router.get('/bookings', chadhawaBookingController.getAllBookings);

// Get booking by ID
router.get('/bookings/:id', chadhawaBookingController.getBookingById);

// Create new booking (Optional, mainly for testing/app)
router.post('/bookings', chadhawaBookingController.createBooking);

// Update booking status
router.patch('/bookings/:id/status', chadhawaBookingController.updateBookingStatus);

// Delete booking
router.delete('/bookings/:id', chadhawaBookingController.deleteBooking);

// ==========================================
// CATEGORY ROUTES
// ==========================================

// Get all categories (with optional active filter)
router.get('/categories', chaddhawaCategoryController.getAllCategories);

// Get category by ID
router.get('/categories/:id', chaddhawaCategoryController.getCategoryById);

// Create new category
router.post('/categories', chaddhawaCategoryController.createCategory);

// Update category
router.put('/categories/:id', chaddhawaCategoryController.updateCategory);

// Delete category
router.delete('/categories/:id', chaddhawaCategoryController.deleteCategory);

// Toggle category active/inactive status
router.patch('/categories/:id/toggle-active', chaddhawaCategoryController.toggleCategoryActive);

// ==========================================
// CHADHAWA ITEMS ROUTES
// ==========================================

// Get all Chadhawa items (with filters for pagination, search, category, active status)
router.get('/items', chadhawaController.getAllChadhawa);

// Get Chadhawa items by category
router.get('/items/category/:categoryId', chadhawaController.getItemsByCategory);

// Get Chadhawa item by ID
router.get('/items/:id', chadhawaController.getChadhawaById);

// Create new Chadhawa item
router.post('/items', chadhawaController.createChadhawa);

// Update Chadhawa item
router.put('/items/:id', chadhawaController.updateChadhawa);

// Delete Chadhawa item
router.delete('/items/:id', chadhawaController.deleteChadhawa);

// Toggle Chadhawa item active/inactive status
router.patch('/items/:id/toggle-active', chadhawaController.toggleChadhawaActive);

module.exports = router;