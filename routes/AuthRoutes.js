const express = require("express");
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const {
  withMobile,
  verifyOtp,
  deleteusers,
  getProfile,
  updateProfile,
  checkMobileAvailability,
  uploadProfileImage,
  createDefaultAdmin,
  adminLogin,
  registerAdmin
} = require("../controller/Authcontroller");

// Import auth middleware
const auth = require("../config/auth");

// Configure multer for profile image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = 'uploads/profiles';
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Check if file is an image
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

// Public routes (no authentication required)
router.post("/register/mobile", withMobile);
router.post("/register/verifilyotp", verifyOtp);
router.post("/check-mobile", checkMobileAvailability);
router.get("/deleteusers", deleteusers);
router.get("/createadmin", createDefaultAdmin);

// Protected routes (authentication required)
router.get("/profile", auth.isAuth, getProfile);
router.put("/profile", auth.isAuth, updateProfile);
router.post("/profile/upload-image", auth.isAuth, upload.single('profileImage'), uploadProfileImage);
router.post("/adminlogin", adminLogin);
router.post("/adminregister", registerAdmin);

module.exports = router;