const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();

// Import controller
const {
    getAllSamuhikPoojas,
    getSamuhikPoojaById,
    createSamuhikPooja,
    updateSamuhikPooja,
    deleteSamuhikPooja,
    toggleActiveStatus,
    addPersonPricing,
    updatePersonPricing,
    removePersonPricing,
    addOffering,
    updateOffering,
    removeOffering,
    getSamuhikPoojaStats,
    // Booking methods
    createSamuhikPujaBooking,
    getAllSamuhikPujaBookings,
    getSamuhikPujaBookingById,
    getSamuhikPujaBookingsByUser,
    updateSamuhikPujaBookingStatus,
    deleteSamuhikPujaBooking,
    getSamuhikPujaBookingStats,
    getAllPujaCategories,
    getPujaCategoryById,
    createPujaCategory,
    updatePujaCategory,
    deletePujaCategory,
} = require('../controller/SamuhikPoojaController');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../uploads/samuhik-pooja');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    // Allow images and videos
    if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only images and videos are allowed.'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 100 * 1024 * 1024, // 100MB limit
        files: 20 // Maximum 20 files
    }
});

// ==================== BOOKING ROUTES (MUST BE BEFORE /:id) ====================
// Specific routes first, then parameterized routes
router.get('/bookings/stats', getSamuhikPujaBookingStats);
router.get('/bookings/user/:userUid', getSamuhikPujaBookingsByUser);
router.get('/bookings', getAllSamuhikPujaBookings);
router.post('/bookings', createSamuhikPujaBooking);
router.get('/bookings/:id', getSamuhikPujaBookingById);
router.patch('/bookings/:id/status', updateSamuhikPujaBookingStatus);
router.delete('/bookings/:id', deleteSamuhikPujaBooking);

// Main CRUD routes
router.get('/stats', getSamuhikPoojaStats);
router.get('/', getAllSamuhikPoojas);

router.post('/', 
    upload.any(), // Accept any field names for files
    createSamuhikPooja
);

router.put('/:id', 
    upload.any(), // Accept any field names for files
    updateSamuhikPooja
);

router.delete('/:id', deleteSamuhikPooja);
router.patch('/:id/toggle-status', toggleActiveStatus);

router.get("/categories/all", getAllPujaCategories);

// GET /api/pujas/categories/:id - Get puja category by ID
router.get("/categories/:id", getPujaCategoryById);

// POST /api/pujas/categories - Create new puja category
router.post("/categories", createPujaCategory);

// PUT /api/pujas/categories/:id - Update puja category
router.put("/categories/:id", updatePujaCategory);

// DELETE /api/pujas/categories/:id - Delete puja category
router.delete("/categories/:id", deletePujaCategory);

// Person Pricing CRUD routes
router.post('/:id/person-pricing', addPersonPricing);
router.put('/:id/person-pricing/:pricingId', updatePersonPricing);
router.delete('/:id/person-pricing/:pricingId', removePersonPricing);

// Offerings CRUD routes
router.post('/:id/offerings', 
    upload.single('image'), 
    addOffering
);
router.put('/:id/offerings/:offeringId', 
    upload.single('image'), 
    updateOffering
);
router.delete('/:id/offerings/:offeringId', removeOffering);

// Dynamic ID route - MUST BE LAST
router.get('/:id', getSamuhikPoojaById);

// Error handling middleware for multer
router.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                status: 'error',
                message: 'File too large. Maximum size is 100MB per file.'
            });
        }
        if (error.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({
                status: 'error',
                message: 'Too many files. Maximum is 20 files per request.'
            });
        }
        if (error.code === 'LIMIT_UNEXPECTED_FILE') {
            return res.status(400).json({
                status: 'error',
                message: 'Unexpected field name in file upload.'
            });
        }
    }
    
    if (error.message === 'Invalid file type. Only images and videos are allowed.') {
        return res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
    
    next(error);
});

module.exports = router;