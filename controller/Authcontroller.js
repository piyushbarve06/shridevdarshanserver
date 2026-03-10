const Admin = require("../models/AdminModel");
const Otp = require("../models/otpModel");
const User = require("../models/userModel");
const Cart = require("../models/cartModel");
const auth = require("../config/auth");
const nodemailer = require('nodemailer');
const bcrypt = require('bcrypt');
require("dotenv").config();

const sendOtpToMobile = async (mobile) => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString(); 
  console.log(`Sending OTP ${otp} to mobile ${mobile}`);
  return otp;
};

const withMobile = async (req, res) => {
  try {
    const { mobile } = req.body;

    if (!mobile || !/^\d{10}$/.test(mobile)) {
      return res.status(200).json({ "status": "error",  message: 'invalid_mobile' });
    }

    // Check if mobile number already exists
    const existingUser = await User.findOne({ mobile });

    const otp = await sendOtpToMobile(mobile);
    // const otp = "123456";
    await Otp.deleteMany({ mobile });

    const otpDoc = new Otp({
      mobile,
      otp,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000) // 5 minutes from now
    });
    await otpDoc.save();
    
    return res.status(200).json({ 
      "status": "success", 
      message: existingUser ? 'otp_sent_login' : 'otp_sent_new_account', 
      mobile, 
      otp,
      isExistingUser: !!existingUser
    });
  } catch (error) {
    console.error('error_with_mobile:', error);
    return res.status(500).json({ error: 'internal_server_error' });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { otp } = req.body;

    if (!otp) {
      return res.status(400).json({ "status": "error",  message: 'otp_required' });
    }

    const otpDoc = await Otp.findOne({ otp: otp.toString() });

    if (!otpDoc) {
      return res.status(400).json({ "status": "error",  message: 'invalid_otp' });
    }

    if (otpDoc.expiresAt < new Date()) {
      await Otp.deleteOne({ _id: otpDoc._id });
      return res.status(400).json({ "status": "error",  message: 'otp_expired' });
    }

    const finduser = await User.findOne({ mobile: otpDoc.mobile });

    let user = {};

    if(finduser){
      user = finduser;
      // Update last login time
      user.lastLogin = new Date();
      await user.save();
    } else {
      // Create new user - ensure mobile uniqueness
      const uid = Math.floor(1000000 + Math.random() * 9000000);
      try {
        const newUser = new User ({
          uid: uid.toString(),
          mobile: otpDoc.mobile,
          lastLogin: new Date()
        });
        await newUser.save();
        user = newUser;
      } catch (error) {
        if (error.code === 11000 || error.message.includes('duplicate')) {
          // Handle duplicate mobile number
          console.log(`Duplicate mobile detected during user creation: ${otpDoc.mobile}`);
          return res.status(400).json({
            status: 'error',
            message: 'mobile_exists_single_account'
          });
        }
        throw error;
      }
    }

    await Otp.deleteOne({ _id: otpDoc._id }); // Clean up

    const token = auth.signInToken(user);
    let cart = await Cart.findOne({ userId: user._id });
    // ✅ If no cart, create new
    if (!cart) {
      cart = new Cart({
        userId: user._id,
        items: [],
      });
      await cart.save();
    }

    return res.status(200).json({
      status: 'success',
      message: 'login_success',
      token,
      usercart: cart,
      user: {
        _id: user._id,
        uid: user.uid,
        username: user.username,
        fullname: user.fullname,
        mobile: user.mobile,
        email: user.email,
        gender: user.gender,
        dateOfBirth: user.dateOfBirth,
        profileImage: user.profileImage,
        address: user.address,
        isActive: user.isActive,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        notificationReminder: user.notificationReminder,
        dainikPanchangAlert: user.dainikPanchangAlert,
        orderUpdates: user.orderUpdates,
        rashiFalReminder: user.rashiFalReminder,
        rashiFalReminderTime: user.rashiFalReminderTime,
        selectedRashi: user.selectedRashi
      }
    });

  } catch (error) {
    console.error('Error in verifyOtp:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'otp_verification_server_error',
      error: error.message 
    });
  }
};

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST, 
  port: process.env.EMAIL_PORT, 
  secure: process.env.EMAIL_SECURE,
  auth: {
    user: process.env.EMAIL_USER, 
    pass: process.env.EMAIL_PASSWORD
  },
  tls: {
    rejectUnauthorized: false 
  }
});

const deleteusers = async (req, res) => {
  try {
    const result = await User.deleteMany({});
    res.status(200).json({ message: 'All users cleared', deletedCount: result.deletedCount });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete users' });
  }
};

// Get user profile
const getProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId).select('-password');
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Profile retrieved successfully',
      user: {
        _id: user._id,
        uid: user.uid,
        username: user.username,
        fullname: user.fullname,
        mobile: user.mobile,
        email: user.email,
        gender: user.gender,
        dateOfBirth: user.dateOfBirth,
        profileImage: user.profileImage,
        address: user.address,
        isActive: user.isActive,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        notificationReminder: user.notificationReminder,
        dainikPanchangAlert: user.dainikPanchangAlert,
        orderUpdates: user.orderUpdates,
        rashiFalReminder: user.rashiFalReminder,
        rashiFalReminderTime: user.rashiFalReminderTime,
        selectedRashi: user.selectedRashi,
        selectedTheme: user.selectedTheme
      }
    });
  } catch (error) {
    console.error('Error in getProfile:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update user profile
const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const { 
      fullname, username, email, gender, dateOfBirth, profileImage, address,
      notificationReminder, dainikPanchangAlert, orderUpdates,
      rashiFalReminder, rashiFalReminderTime, selectedRashi, selectedTheme
    } = req.body;

    // Validate email format if provided
    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({
        status: 'error',
        message: 'Please enter a valid email address'
      });
    }

    // Validate gender if provided
    if (gender && !['Male', 'Female', 'Other'].includes(gender)) {
      return res.status(400).json({
        status: 'error',
        message: 'Gender must be Male, Female, or Other'
      });
    }

    // Validate date of birth if provided
    if (dateOfBirth) {
      const dob = new Date(dateOfBirth);
      if (isNaN(dob.getTime()) || dob > new Date()) {
        return res.status(400).json({
          status: 'error',
          message: 'Please enter a valid date of birth'
        });
      }
    }

    // Check if email is already taken by another user
    if (email) {
      const existingUser = await User.findOne({ 
        email: email, 
        _id: { $ne: userId } 
      });
      if (existingUser) {
        return res.status(400).json({
          status: 'error',
          message: 'Email address is already registered with another account'
        });
      }
    }

    // Check if username is already taken by another user
    if (username) {
      const existingUser = await User.findOne({ 
        username: username, 
        _id: { $ne: userId } 
      });
      if (existingUser) {
        return res.status(400).json({
          status: 'error',
          message: 'Username is already taken'
        });
      }
    }

    const updateData = {};
    if (fullname !== undefined) updateData.fullname = fullname;
    if (username !== undefined) updateData.username = username;
    if (email !== undefined) updateData.email = email;
    if (gender !== undefined) updateData.gender = gender;
    if (dateOfBirth !== undefined) updateData.dateOfBirth = new Date(dateOfBirth);
    if (profileImage !== undefined) updateData.profileImage = profileImage;
    if (address !== undefined) updateData.address = address;
    if (notificationReminder !== undefined) updateData.notificationReminder = notificationReminder;
    if (dainikPanchangAlert !== undefined) updateData.dainikPanchangAlert = dainikPanchangAlert;
    if (orderUpdates !== undefined) updateData.orderUpdates = orderUpdates;
    if (rashiFalReminder !== undefined) updateData.rashiFalReminder = rashiFalReminder;
    if (rashiFalReminderTime !== undefined) updateData.rashiFalReminderTime = rashiFalReminderTime;
    if (selectedRashi !== undefined) updateData.selectedRashi = selectedRashi;
    if (selectedTheme !== undefined) updateData.selectedTheme = selectedTheme;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully',
      user: {
        _id: updatedUser._id,
        uid: updatedUser.uid,
        username: updatedUser.username,
        fullname: updatedUser.fullname,
        mobile: updatedUser.mobile,
        email: updatedUser.email,
        gender: updatedUser.gender,
        dateOfBirth: updatedUser.dateOfBirth,
        profileImage: updatedUser.profileImage,
        address: updatedUser.address,
        isActive: updatedUser.isActive,
        lastLogin: updatedUser.lastLogin,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt,
        notificationReminder: updatedUser.notificationReminder,
        dainikPanchangAlert: updatedUser.dainikPanchangAlert,
        orderUpdates: updatedUser.orderUpdates,
        rashiFalReminder: updatedUser.rashiFalReminder,
        rashiFalReminderTime: updatedUser.rashiFalReminderTime,
        selectedRashi: updatedUser.selectedRashi,
        selectedTheme: updatedUser.selectedTheme
      }
    });
  } catch (error) {
    console.error('Error in updateProfile:', error);
    
    // Handle duplicate mobile error
    if (error.code === 'DUPLICATE_MOBILE') {
      return res.status(400).json({
        status: 'error',
        message: error.message
      });
    }

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        status: 'error',
        message: messages.join(', ')
      });
    }

    return res.status(500).json({
      status: 'error',
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Check mobile number availability
const checkMobileAvailability = async (req, res) => {
  try {
    const { mobile } = req.body;

    if (!mobile || !/^\d{10}$/.test(mobile)) {
      return res.status(400).json({
        status: 'error',
        message: 'Please enter a valid 10-digit mobile number'
      });
    }

    const existingUser = await User.findOne({ mobile });
    
    return res.status(200).json({
      status: 'success',
      available: !existingUser,
      message: existingUser 
        ? 'Mobile number is already registered. One mobile number can only have one account.' 
        : 'Mobile number is available'
    });
  } catch (error) {
    console.error('Error in checkMobileAvailability:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Upload profile image
const uploadProfileImage = async (req, res) => {
  try {
    const userId = req.user._id;
    
    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'No image file provided'
      });
    }

    // The file path will be available in req.file.path after multer processing
    const imagePath = req.file.path.replace(/\\/g, '/'); // Normalize path separators

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: { profileImage: imagePath } },
      { new: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Profile image uploaded successfully',
      profileImage: imagePath,
    });
    
  } catch (error) {
    console.error('Error in uploadProfileImage:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error',
      error: error.message
    });
  }
};

const createDefaultAdmin = async (req, res) => {
  try {
    // Check if any admin exists
    const adminExists = await Admin.findOne({});
    
    if (adminExists) {
      return res.status(400).json({
        status: 'error',
        message: 'Admin already exists'
      });
    }

    // Create default admin
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const uid = Math.floor(1000000 + Math.random() * 9000000);
    
    const admin = new Admin({
      uid,
      email: 'admin@shridevdarshan.com',
      password: hashedPassword
    });
    
    await admin.save();
    
    return res.status(200).json({
      status: 'success',
      message: 'Default admin created successfully',
      data: {
        email: 'admin@shridevdarshan.com',
        password: 'admin123'
      }
    });
  } catch (error) {
    console.error('Error creating default admin:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Something went wrong!!',
      errorlog: error
    });
  }
};

const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email });

    if (!admin) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid username or password',
      });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    
    if (!isMatch) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid username or password',
      });
    }

    const token = auth.signInToken(admin);

    return res.status(200).json({
      status: 'success',
      message: 'You are signed in successfully!',
      token,
      data: {
        token,
      },
    });
  } catch (error) {
    console.error('Error in adminLogin:', error);
    return res.status(500).json({ "status": "error", "errorlog": error, message: 'Something went wrong!!' });
  }
};

const registerAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const existingUser = await Admin.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new Admin({
      uid: "9879879870",
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    await newUser.save(); // 🔥 THIS WAS MISSING

    return res.status(201).json({
      success: true,
      message: 'Admin registered successfully',
      admin: {
        id: newUser._id,
        email: newUser.email,
      },
    });
  } catch (err) {
    console.error('Admin register error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

module.exports = { 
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
};