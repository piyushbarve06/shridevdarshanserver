const Jyotishacharya = require("../models/jyotishacharyaModel");
const User = require("../models/userModel");
const JyotishAppointment = require("../models/jyotishAppointmentModel");
const { getFileUrl } = require("../middleware/uploadMiddleware");

// Get all jyotishacharyas
const getAllJyotishacharyas = async (req, res) => {
  try {
    const jyotishacharyas = await Jyotishacharya.find().sort({ createdAt: -1 });
    return res.status(200).json({
      status: 'success',
      message: 'Jyotishacharyas retrieved successfully',
      data: jyotishacharyas
    });
  } catch (error) {
    console.error('Error in getAllJyotishacharyas:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get jyotishacharya by ID
const getJyotishacharyaById = async (req, res) => {
  try {
    const { id } = req.params;
    const jyotishacharya = await Jyotishacharya.findById(id).populate("userId", "_id username profileImage mobile");
    
    if (!jyotishacharya) {
      return res.status(404).json({
        status: 'error',
        message: 'Jyotishacharya not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Jyotishacharya retrieved successfully',
      data: jyotishacharya
    });
  } catch (error) {
    console.error('Error in getJyotishacharyaById:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Create new jyotishacharya
const createJyotishacharya = async (req, res) => {
  try {
    const { 
      acharyaName, 
      acharyaNameHindi,
      designation,
      designationHindi,
      languages, 
      languagesHindi,
      mobileNumber, 
      experience, 
      consultationFee, 
      description, 
      descriptionHindi,
      availableServices, 
      availableServicesHindi,
      profileImage,
      isActive 
    } = req.body;

    // Validate required fields
    if (!acharyaName) return res.status(400).json({ status: 'error', message: 'Acharya name is required' });
    if (!mobileNumber) return res.status(400).json({ status: 'error', message: 'Acharya Mobile Number is required' });
    if (!designation) return res.status(400).json({ status: 'error', message: 'Designation is required' });
    if (!languages || languages.length === 0) return res.status(400).json({ status: 'error', message: 'At least one language is required' });
    if (experience === undefined || experience === null) return res.status(400).json({ status: 'error', message: 'Experience is required' });
    if (consultationFee === undefined || consultationFee === null) return res.status(400).json({ status: 'error', message: 'Consultation fee is required' });
    if (!availableServices || availableServices.length === 0) return res.status(400).json({ status: 'error', message: 'At least one service is required' });
    if (!profileImage) return res.status(400).json({ status: 'error', message: 'Profile image is required' });

    // Handle image path - check if it's just filename or full path
    let imageUrl = profileImage;
    if (profileImage && !profileImage.startsWith('/uploads')) {
        imageUrl = getFileUrl(req, profileImage, 'jyotish');
    }

    const finduser = await User.findOne({ mobile: mobileNumber });

    if(finduser){
      return res.status(400).json({
        status: 'error',
        message: 'Mobile number already exists'
      });
    }

    const uid = Math.floor(1000000 + Math.random() * 9000000);
    const newUser = new User ({
      uid: uid.toString(),
      mobile: mobileNumber,
      isAcharya: true,
      lastLogin: new Date()
    });
    await newUser.save();

    const newJyotishacharya = new Jyotishacharya({
      userId: newUser._id,
      acharyaName: acharyaName.trim(),
      acharyaNameHindi: acharyaNameHindi ? acharyaNameHindi.trim() : '',
      designation: designation.trim(),
      designationHindi: designationHindi ? designationHindi.trim() : '',
      mobileNumber,
      languages,
      languagesHindi: languagesHindi || [],
      experience,
      consultationFee,
      description: description ? description.trim() : '',
      descriptionHindi: descriptionHindi ? descriptionHindi.trim() : '',
      availableServices,
      availableServicesHindi: availableServicesHindi || [],
      profileImage: imageUrl,
      isActive: isActive !== undefined ? isActive : true
    });

    await newJyotishacharya.save();

    

    return res.status(201).json({
      status: 'success',
      message: 'Jyotishacharya created successfully',
      data: newJyotishacharya
    });
  } catch (error) {
    console.error('Error in createJyotishacharya:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        status: 'error',
        message: errors.join(', ')
      });
    }

    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Update jyotishacharya
const updateJyotishacharya = async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      acharyaName, 
      acharyaNameHindi,
      designation,
      designationHindi,
      languages, 
      languagesHindi,
      mobileNumber,
      experience, 
      consultationFee, 
      description, 
      descriptionHindi,
      availableServices, 
      availableServicesHindi,
      profileImage,
      isActive
    } = req.body;

    const jyotishacharya = await Jyotishacharya.findById(id);
    if (!jyotishacharya) {
      return res.status(404).json({
        status: 'error',
        message: 'Jyotishacharya not found'
      });
    }

    // Validate required fields if they are being updated
    if (acharyaName !== undefined && !acharyaName.trim()) return res.status(400).json({ status: 'error', message: 'Acharya name cannot be empty' });
    if (designation !== undefined && !designation.trim()) return res.status(400).json({ status: 'error', message: 'Designation cannot be empty' });
    
    const updateData = {};
    if (acharyaName !== undefined) updateData.acharyaName = acharyaName.trim();
    if (acharyaNameHindi !== undefined) updateData.acharyaNameHindi = acharyaNameHindi.trim();
    if (designation !== undefined) updateData.designation = designation.trim();
    if (designationHindi !== undefined) updateData.designationHindi = designationHindi.trim();
    if (languages !== undefined) updateData.languages = languages;
    if (languagesHindi !== undefined) updateData.languagesHindi = languagesHindi;
    if (mobileNumber !== undefined) updateData.mobileNumber = mobileNumber;
    if (experience !== undefined) updateData.experience = experience;
    if (consultationFee !== undefined) updateData.consultationFee = consultationFee;
    if (description !== undefined) updateData.description = description ? description.trim() : '';
    if (descriptionHindi !== undefined) updateData.descriptionHindi = descriptionHindi ? descriptionHindi.trim() : '';
    if (availableServices !== undefined) updateData.availableServices = availableServices;
    if (availableServicesHindi !== undefined) updateData.availableServicesHindi = availableServicesHindi;
    if (isActive !== undefined) updateData.isActive = isActive;

    if (profileImage !== undefined) {
        let imageUrl = profileImage;
        if (profileImage && !profileImage.startsWith('/uploads')) {
            imageUrl = getFileUrl(req, profileImage, 'jyotish');
        }
        updateData.profileImage = imageUrl;
    }

    const updatedJyotishacharya = await Jyotishacharya.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      status: 'success',
      message: 'Jyotishacharya updated successfully',
      data: updatedJyotishacharya
    });
  } catch (error) {
    console.error('Error in updateJyotishacharya:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        status: 'error',
        message: errors.join(', ')
      });
    }

    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Delete jyotishacharya
const deleteJyotishacharya = async (req, res) => {
  try {
    const { id } = req.params;

    const jyotishacharya = await Jyotishacharya.findById(id);
    if (!jyotishacharya) {
      return res.status(404).json({
        status: 'error',
        message: 'Jyotishacharya not found'
      });
    }

    await Jyotishacharya.findByIdAndDelete(id);

    return res.status(200).json({
      status: 'success',
      message: 'Jyotishacharya deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteJyotishacharya:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Toggle jyotishacharya status
const toggleJyotishacharyaStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const jyotishacharya = await Jyotishacharya.findById(id);
    if (!jyotishacharya) {
      return res.status(404).json({
        status: 'error',
        message: 'Jyotishacharya not found'
      });
    }

    const updatedJyotishacharya = await Jyotishacharya.findByIdAndUpdate(
      id,
      { isActive: isActive !== undefined ? isActive : !jyotishacharya.isActive },
      { new: true }
    );

    return res.status(200).json({
      status: 'success',
      message: `Jyotishacharya ${updatedJyotishacharya.isActive ? 'activated' : 'deactivated'} successfully`,
      data: updatedJyotishacharya
    });
  } catch (error) {
    console.error('Error in toggleJyotishacharyaStatus:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Book appointment
const bookAppointment = async (req, res) => {
  try {
    const { userId, jyotishacharyaId } = req.body;

    if (!userId || !jyotishacharyaId) {
      return res.status(400).json({
        status: 'error',
        message: 'User ID and Jyotishacharya ID are required'
      });
    }

    const newAppointment = new JyotishAppointment({
      userId,
      jyotishacharyaId,
      bookingDate: new Date()
    });

    await newAppointment.save();

    return res.status(201).json({
      status: 'success',
      message: 'Appointment booked successfully',
      data: newAppointment
    });
  } catch (error) {
    console.error('Error in bookAppointment:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getAllJyotishacharyas,
  getJyotishacharyaById,
  createJyotishacharya,
  updateJyotishacharya,
  deleteJyotishacharya,
  toggleJyotishacharyaStatus,
  bookAppointment
};
