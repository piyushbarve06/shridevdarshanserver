const mongoose = require('mongoose');
const PujaBooking = require('../models/pujaBookingNewModel');
const Puja = require('../models/pujaModel');
const { v4: uuidv4 } = require('uuid');

// Create a new puja booking
const createBooking = async (req, res) => {
  try {
    const {
      fullName,
      mobileNumber,
      email,
      pujaId,
      userId,
      pujaType,
      preferredDate,
      preferredTime,
      address,
      location,
      additionalNotes,
      totalAmount,
      bookingType = 'inquiry',
      paymentMethod,
      paymentId,
      orderId,
      receiptId,
    } = req.body;

    /* -------------------- REQUIRED FIELD CHECK -------------------- */
    const missingFields = [];
    if (!fullName?.trim()) missingFields.push('Full Name');
    if (!mobileNumber?.trim()) missingFields.push('Mobile Number');
    if (!pujaId) missingFields.push('Puja ID');
    if (!userId) missingFields.push('User ID');
    if (!pujaType?.trim()) missingFields.push('Puja Type');
    if (!preferredDate) missingFields.push('Preferred Date');
    if (!preferredTime?.trim()) missingFields.push('Preferred Time');

    if (missingFields.length) {
      return res.status(400).json({
        status: 'error',
        message: `Missing required fields: ${missingFields.join(', ')}`
      });
    }

    /* -------------------- MOBILE VALIDATION -------------------- */
    const mobileRegex = /^[6-9]\d{9}$/;
    if (!mobileRegex.test(mobileNumber)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid mobile number format'
      });
    }

    /* -------------------- EMAIL VALIDATION -------------------- */
    if (email?.trim()) {
      const emailRegex =
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          status: 'error',
          message: 'Invalid email format'
        });
      }
    }

    /* -------------------- DATE VALIDATION -------------------- */
    const selectedDate = new Date(preferredDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      return res.status(400).json({
        status: 'error',
        message: 'Preferred date cannot be in the past'
      });
    }

    /* -------------------- BOOKING TYPE VALIDATION -------------------- */
    if (bookingType === 'booking') {
      if (!paymentMethod) {
        return res.status(400).json({
          status: 'error',
          message: 'Payment method is required'
        });
      }

      if (!['online', 'wallet', 'cod'].includes(paymentMethod)) {
        return res.status(400).json({
          status: 'error',
          message: 'Invalid payment method'
        });
      }

      if (paymentMethod === 'online' && !paymentId) {
        return res.status(400).json({
          status: 'error',
          message: 'Payment ID is required for online payment'
        });
      }
    }

    /* -------------------- PUJA CHECK -------------------- */
    let puja;
    try {
      puja = await Puja.findById(pujaId);
    } catch {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid puja ID'
      });
    }

    if (!puja) {
      return res.status(404).json({
        status: 'error',
        message: 'Puja not found'
      });
    }

    /* -------------------- PAYMENT STATUS LOGIC -------------------- */
    const isPaid =
      paymentMethod === 'online' || paymentMethod === 'wallet';

    /* -------------------- BASE BOOKING DATA -------------------- */
    const bookingData = {
      uid: uuidv4(),
      userId,
      fullName: fullName.trim(),
      mobileNumber,
      email: email?.trim(),
      pujaId,
      pujaType,
      preferredDate: selectedDate,
      preferredTime,
      additionalNotes,
      totalAmount: Number(totalAmount) || puja.price,
      bookingType,
      paymentMethod,
      paymentId,
      orderId,
      receiptId,
      status: isPaid ? 'confirmed' : 'pending',
      paymentStatus: isPaid ? 'paid' : 'pending'
    };

    /* -------------------- ADDRESS (ObjectId ONLY) -------------------- */
    if (address && mongoose.Types.ObjectId.isValid(address)) {
      bookingData.address = address;
    }

    /* -------------------- LOCATION (ONLY IF VALID) -------------------- */
    if (
      location &&
      Array.isArray(location.coordinates) &&
      location.coordinates.length === 2
    ) {
      bookingData.location = {
        local: location.local || null,
        type: 'Point',
        coordinates: location.coordinates
      };
    }

    /* -------------------- SAVE -------------------- */
    const booking = new PujaBooking(bookingData);
    const savedBooking = await booking.save();

    await savedBooking.populate('pujaId');

    const message =
      bookingType === 'inquiry'
        ? 'Inquiry submitted successfully. Our team will contact you soon.'
        : 'Booking confirmed successfully';

    return res.status(201).json({
      status: 'success',
      message,
      data: savedBooking
    });

  } catch (error) {
    console.error('Error creating booking:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all bookings
const getAllBookings = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, pujaId, mobileNumber } = req.query;
    
    // Build filter object
    const filter = { isActive: true };
    if (status) filter.status = status;
    if (pujaId) filter.pujaId = pujaId;
    if (mobileNumber) filter.mobileNumber = { $regex: mobileNumber, $options: 'i' };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const bookings = await PujaBooking.find(filter)
      .populate('pujaId', 'title subtitle price category images')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await PujaBooking.countDocuments(filter);

    res.status(200).json({
      status: 'success',
      data: bookings,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get booking by ID
const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await PujaBooking.findById(id)
      .populate('pujaId', 'title subtitle description price category images duration');

    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Booking not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: booking
    });

  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update booking status
const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, paymentStatus, paymentId } = req.body;

    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    const validPaymentStatuses = ['pending', 'paid', 'failed', 'refunded'];

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid status'
      });
    }

    if (paymentStatus && !validPaymentStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid payment status'
      });
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (paymentId) updateData.paymentId = paymentId;

    const booking = await PujaBooking.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('pujaId', 'title subtitle price category images');

    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Booking not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Booking updated successfully',
      data: booking
    });

  } catch (error) {
    console.error('Error updating booking:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update booking details
const updateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      fullName,
      mobileNumber,
      email,
      preferredDate,
      preferredTime,
      address,
      location,
      additionalNotes
    } = req.body;

    const updateData = {};
    if (fullName) updateData.fullName = fullName;
    if (mobileNumber) updateData.mobileNumber = mobileNumber;
    if (email) updateData.email = email;
    if (preferredDate) updateData.preferredDate = new Date(preferredDate);
    if (preferredTime) updateData.preferredTime = preferredTime;
    if (address) updateData.address = address;
    if (location && location.coordinates && location.coordinates.length === 2) {
      updateData.location = location;
    }
    if (additionalNotes !== undefined) updateData.additionalNotes = additionalNotes;

    const booking = await PujaBooking.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('pujaId', 'title subtitle price category images');

    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Booking not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Booking updated successfully',
      data: booking
    });

  } catch (error) {
    console.error('Error updating booking:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete booking (soft delete)
const deleteBooking = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await PujaBooking.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Booking not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Booking deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting booking:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get bookings by mobile number
const getBookingsByMobile = async (req, res) => {
  try {
    const { mobileNumber } = req.params;

    const bookings = await PujaBooking.find({ 
      mobileNumber, 
      isActive: true 
    })
      .populate('pujaId', 'title subtitle price category images')
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      data: bookings
    });

  } catch (error) {
    console.error('Error fetching bookings by mobile:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get booking statistics
const getBookingStats = async (req, res) => {
  try {
    const stats = await PujaBooking.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$totalAmount' }
        }
      }
    ]);

    const totalBookings = await PujaBooking.countDocuments({ isActive: true });
    const todayBookings = await PujaBooking.countDocuments({
      isActive: true,
      createdAt: {
        $gte: new Date(new Date().setHours(0, 0, 0, 0)),
        $lt: new Date(new Date().setHours(23, 59, 59, 999))
      }
    });

    res.status(200).json({
      status: 'success',
      data: {
        statusStats: stats,
        totalBookings,
        todayBookings
      }
    });

  } catch (error) {
    console.error('Error fetching booking stats:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createBooking,
  getAllBookings,
  getBookingById,
  updateBookingStatus,
  updateBooking,
  deleteBooking,
  getBookingsByMobile,
  getBookingStats
};