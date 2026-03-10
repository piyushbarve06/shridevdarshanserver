const ChadhawaBooking = require('../models/chadhawaBookingModel');
const { Chadhawa } = require('../models/chadhawaModel');
const { v4: uuidv4 } = require('uuid');

// Create a new Chadhawa booking
const createBooking = async (req, res) => {
  try {
    const {
      fullName,
      mobileNumber,
      email,
      userId,
      chadawaId,
      offerings,
      offeringDate,
      address,
      totalAmount,
      paymentId,
      orderId,
      receiptId,
      paymentMethod,
      specialRequests
    } = req.body;

    // Basic validation
    if (!fullName || !mobileNumber || !userId || !chadawaId || !offerings || offerings.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Missing required fields'
      });
    }

    // Verify Chadhawa exists
    const chadhawa = await Chadhawa.findById(chadawaId);
    if (!chadhawa) {
      return res.status(404).json({
        status: 'error',
        message: 'Chadhawa item not found'
      });
    }

    const booking = new ChadhawaBooking({
      fullName,
      mobileNumber,
      email,
      userId,
      chadawaId,
      offerings,
      offeringDate,
      address,
      totalAmount,
      status: 'pending',
      paymentStatus: paymentId ? 'paid' : 'pending',
      paymentId,
      orderId,
      receiptId,
      paymentMethod,
      specialRequests
    });

    const savedBooking = await booking.save();
    
    res.status(201).json({
      status: 'success',
      message: 'Booking created successfully',
      data: savedBooking
    });

  } catch (error) {
    console.error('Error creating Chadhawa booking:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all bookings
const getAllBookings = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;
    
    // Build filter object
    const filter = { isActive: true };
    if (status) filter.status = status;
    
    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { mobileNumber: { $regex: search, $options: 'i' } },
        { orderId: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const bookings = await ChadhawaBooking.find(filter)
      .populate('chadawaId', 'nameEnglish nameHindi locationEnglish locationHindi')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await ChadhawaBooking.countDocuments(filter);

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
    console.error('Error fetching Chadhawa bookings:', error);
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

    const booking = await ChadhawaBooking.findById(id)
      .populate('chadawaId', 'nameEnglish nameHindi locationEnglish locationHindi images');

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
    console.error('Error fetching Chadhawa booking:', error);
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
    const { status, paymentStatus } = req.body;

    const validStatuses = ['pending', 'on_the_way', 'delivered', 'not_delivered', 'returned', 'cancelled'];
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

    const booking = await ChadhawaBooking.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('chadawaId', 'nameEnglish nameHindi locationEnglish locationHindi');

    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Booking not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Booking status updated successfully',
      data: booking
    });

  } catch (error) {
    console.error('Error updating Chadhawa booking status:', error);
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

    const booking = await ChadhawaBooking.findByIdAndUpdate(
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
    console.error('Error deleting Chadhawa booking:', error);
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
  deleteBooking
};
