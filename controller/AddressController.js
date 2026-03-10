const Address = require("../models/addressModel");

// Get all address
const getAllAddressByUserId = async (req, res) => {
  try {
    const { userid } = req.params;

    const address = await Address
      .find({ userid: userid })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      status: 'success',
      message: 'Address retrieved successfully',
      data: address
    });
  } catch (error) {
    console.error('Error in getAllAddressByUserId:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};


// Get address by ID
const getAddressById = async (req, res) => {
  try {
    const { id } = req.params;
    const address = await Address.findById(id);
    
    if (!address) {
      return res.status(404).json({
        status: 'error',
        message: 'Address not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Address retrieved successfully',
      data: address
    });
  } catch (error) {
    console.error('Error in getAddressById:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Create new Address
const createAddress = async (req, res) => {
  try {
    const { 
      userid,
      name, 
      phone, 
      details, 
      landmark, 
      pincode, 
      country,
      city,
      state,
      type
    } = req.body;

    // Validate required fields
    if (!name) {
      return res.status(400).json({
        status: 'error',
        message: 'Name is required'
      });
    }

    if (!phone) {
      return res.status(400).json({
        status: 'error',
        message: 'Phone Number is required'
      });
    }

    if (!details) {
      return res.status(400).json({
        status: 'error',
        message: 'Address details is required'
      });
    }

    if (!pincode) {
      return res.status(400).json({
        status: 'error',
        message: 'Pincode is required'
      });
    }

    if (!state) {
      return res.status(400).json({
        status: 'error',
        message: 'State is required'
      });
    }

    if (!city) {
      return res.status(400).json({
        status: 'error',
        message: 'City is required'
      });
    }

    const newAddress = new Address({
      userid,
      fullName: name.trim(),
      phonename: phone,
      addressdetails: details.trim(),
      landmark: landmark.trim(),
      pincode,
      country: country ?? "India",
      city,
      state,
      addresstype: type ?? "HOME",
      isActive: true
    });

    await newAddress.save();

    return res.status(201).json({
      status: 'success',
      message: 'Address created successfully',
      data: newAddress
    });
  } catch (error) {
    console.error('Error in createAddress:', error);
    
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

// Update acharya
const updateAddress = async (req, res) => {
  try {
    const { userid } = req.params;
    const { 
      id,
      name, 
      phone, 
      details, 
      landmark, 
      pincode, 
      country,
      city,
      state,
      type
    } = req.body;

    const address = await Address.findById(id);
    if (!address) {
      return res.status(404).json({
        status: 'error',
        message: 'Address not found'
      });
    }

    // Validate required fields
    if (!name) {
      return res.status(400).json({
        status: 'error',
        message: 'Name is required'
      });
    }

    if (!phone) {
      return res.status(400).json({
        status: 'error',
        message: 'Phone Number is required'
      });
    }

    if (!details) {
      return res.status(400).json({
        status: 'error',
        message: 'Address details is required'
      });
    }

    if (!pincode) {
      return res.status(400).json({
        status: 'error',
        message: 'Pincode is required'
      });
    }

    if (!state) {
      return res.status(400).json({
        status: 'error',
        message: 'State is required'
      });
    }

    if (!city) {
      return res.status(400).json({
        status: 'error',
        message: 'City is required'
      });
    }

    const updatedAddress = await Address.findByIdAndUpdate(
      id,
      {
        fullname: name.trim(),
        phonename: phone,
        addressdetails: details.trim(),
        landmark: landmark.trim(),
        pincode,
        country: country ? country : address.country,
        city,
        state,
        addresstype: type !== undefined ? type : address.type,
      },
      { new: true }
    );

    return res.status(200).json({
      status: 'success',
      message: 'Address updated successfully',
      data: updatedAddress
    });
  } catch (error) {
    console.error('Error in updateBanner:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Delete acharya
const deleteAddress = async (req, res) => {
  try {
    const { id } = req.params;

    const address = await Address.findByIdAndDelete(id);

    if (!address) {
      return res.status(404).json({
        status: 'error',
        message: 'Address not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Address deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteAddress:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};


// Toggle acharya status
const toggleAddressStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const address = await Address.findById(id);
    if (!address) {
      return res.status(404).json({
        status: 'error',
        message: 'Address not found'
      });
    }

    const updatedAddress = await Address.findByIdAndUpdate(
      id,
      { isActive: isActive !== undefined ? isActive : !address.isActive },
      { new: true }
    );

    return res.status(200).json({
      status: 'success',
      message: `Address ${updatedAddress.isActive ? 'activated' : 'deactivated'} successfully`,
      data: updatedAddress
    });
  } catch (error) {
    console.error('Error in toggleAddressStatus:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

module.exports = {
  getAllAddressByUserId,
  getAddressById,
  createAddress,
  updateAddress,
  deleteAddress,
  toggleAddressStatus
};