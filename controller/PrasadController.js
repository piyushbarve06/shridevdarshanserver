const { Prasad } = require('../models/prasadModel');
const { PrasadBooking } = require('../models/prasadBookingModel');
const mongoose = require('mongoose');

const prasadController = {
  // Get all Prasads
  async getAllPrasad(req, res) {
    try {
      const { isActive, search, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
      const filter = {};
      
      if (isActive !== undefined) {
        filter.isActive = isActive === 'true';
      }

      if (search) {
        filter.$or = [
          { nameEnglish: { $regex: search, $options: 'i' } },
          { nameHindi: { $regex: search, $options: 'i' } }
        ];
      }

      const sortObj = {};
      sortObj[sortBy] = sortOrder === 'desc' ? -1 : 1;

      const prasads = await Prasad.find(filter).sort(sortObj);
      res.status(200).json({
        success: true,
        message: 'Prasads retrieved successfully',
        data: prasads
      });
    } catch (error) {
      console.error('Error getting prasads:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get prasads',
        error: error.message
      });
    }
  },

  // Get Prasad by ID
  async getPrasadById(req, res) {
    try {
      const prasad = await Prasad.findById(req.params.id);
      if (!prasad) {
        return res.status(404).json({
          success: false,
          message: 'Prasad not found'
        });
      }
      res.status(200).json({
        success: true,
        data: prasad
      });
    } catch (error) {
      console.error('Error getting prasad:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get prasad',
        error: error.message
      });
    }
  },

  // Create new Prasad
  async createPrasad(req, res) {
    try {
      const {
        nameEnglish,
        nameHindi,
        descriptionEnglish,
        descriptionHindi,
        highlightEnglish,
        highlightHindi,
        images,
        price,
        discountType,
        discountValue,
        includeDelivery,
        includes
      } = req.body;

      // Validation
      if (!nameEnglish || !nameHindi) {
        return res.status(400).json({
          success: false,
          message: 'nameEnglish and nameHindi are required'
        });
      }

      if (price === undefined || price === null) {
        return res.status(400).json({
          success: false,
          message: 'Price is required'
        });
      }

      // Check if prasad with same name already exists
      const existingPrasad = await Prasad.findOne({
        $or: [
          { nameEnglish: { $regex: new RegExp(`^${nameEnglish}$`, 'i') } },
          { nameHindi: { $regex: new RegExp(`^${nameHindi}$`, 'i') } }
        ]
      });

      if (existingPrasad) {
        return res.status(409).json({
          success: false,
          message: 'Prasad with this name already exists'
        });
      }

      const newPrasad = new Prasad({
        nameEnglish,
        nameHindi,
        descriptionEnglish,
        descriptionHindi,
        highlightEnglish,
        highlightHindi,
        images: images || [],
        price,
        discountType: discountType || 'fixed',
        discountValue: discountValue || 0,
        includeDelivery: includeDelivery || false,
        includes: includes || []
      });

      const savedPrasad = await newPrasad.save();
      res.status(201).json({
        success: true,
        message: 'Prasad created successfully',
        data: savedPrasad
      });
    } catch (error) {
      console.error('Error creating prasad:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create prasad',
        error: error.message
      });
    }
  },

  // Update Prasad
  async updatePrasad(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Check if prasad exists
      const existingPrasad = await Prasad.findById(id);
      if (!existingPrasad) {
        return res.status(404).json({
          success: false,
          message: 'Prasad not found'
        });
      }

      // Check for duplicate names (excluding current prasad)
      if (updateData.nameEnglish || updateData.nameHindi) {
        const duplicatePrasad = await Prasad.findOne({
          _id: { $ne: id },
          $or: [
            ...(updateData.nameEnglish ? [{ nameEnglish: { $regex: new RegExp(`^${updateData.nameEnglish}$`, 'i') } }] : []),
            ...(updateData.nameHindi ? [{ nameHindi: { $regex: new RegExp(`^${updateData.nameHindi}$`, 'i') } }] : [])
          ]
        });

        if (duplicatePrasad) {
          return res.status(409).json({
            success: false,
            message: 'Prasad with this name already exists'
          });
        }
      }

      const updatedPrasad = await Prasad.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      );

      res.status(200).json({
        success: true,
        message: 'Prasad updated successfully',
        data: updatedPrasad
      });
    } catch (error) {
      console.error('Error updating prasad:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update prasad',
        error: error.message
      });
    }
  },

  // Delete Prasad
  async deletePrasad(req, res) {
    try {
      const { id } = req.params;

      // Check if prasad exists
      const prasad = await Prasad.findById(id);
      if (!prasad) {
        return res.status(404).json({
          success: false,
          message: 'Prasad not found'
        });
      }

      await Prasad.findByIdAndDelete(id);

      res.status(200).json({
        success: true,
        message: 'Prasad deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting prasad:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete prasad',
        error: error.message
      });
    }
  },

  // Toggle Prasad Active/Inactive status
  async togglePrasadActive(req, res) {
    try {
      const { id } = req.params;

      // Check if prasad exists
      const prasad = await Prasad.findById(id);
      if (!prasad) {
        return res.status(404).json({
          success: false,
          message: 'Prasad not found'
        });
      }

      prasad.isActive = !prasad.isActive;
      const updatedPrasad = await prasad.save();

      res.status(200).json({
        success: true,
        message: `Prasad ${updatedPrasad.isActive ? 'activated' : 'deactivated'} successfully`,
        data: updatedPrasad
      });
    } catch (error) {
      console.error('Error toggling prasad active status:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to toggle prasad active status',
        error: error.message
      });
    }
  },

  // --- Prasad Booking Methods ---

  // Get all Prasad Bookings
  async getAllBookings(req, res) {
    try {
      const { page = 1, limit = 10, search, status } = req.query;
      const skip = (page - 1) * limit;
      
      const filter = {};

      if (status) {
        filter.status = status;
      }

      if (search) {
        filter.$or = [
          { userName: { $regex: search, $options: 'i' } },
          { mobileNumber: { $regex: search, $options: 'i' } },
          { orderId: { $regex: search, $options: 'i' } },
          { productName: { $regex: search, $options: 'i' } }
        ];
      }

      const bookings = await PrasadBooking.find(filter)
        .sort({ createdAt: -1 })
        .skip(parseInt(skip))
        .limit(parseInt(limit));

      const total = await PrasadBooking.countDocuments(filter);

      res.status(200).json({
        success: true,
        data: bookings,
        pagination: {
          totalItems: total,
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          itemsPerPage: parseInt(limit)
        }
      });
    } catch (error) {
      console.error('Error getting prasad bookings:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get prasad bookings',
        error: error.message
      });
    }
  },

  // Get Booking by ID
  async getBookingById(req, res) {
    try {
      const { id } = req.params;
      const booking = await PrasadBooking.findById(id);

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: 'Booking not found'
        });
      }

      res.status(200).json({
        success: true,
        data: booking
      });
    } catch (error) {
      console.error('Error getting prasad booking:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get booking',
        error: error.message
      });
    }
  },

  // Update Booking Status
  async updateBookingStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status) {
        return res.status(400).json({
          success: false,
          message: 'Status is required'
        });
      }

      const booking = await PrasadBooking.findByIdAndUpdate(
        id,
        { status },
        { new: true }
      );

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: 'Booking not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Booking status updated successfully',
        data: booking
      });
    } catch (error) {
      console.error('Error updating booking status:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update booking status',
        error: error.message
      });
    }
  },

  async createBooking(req, res) {
    try {
      const {
        userName,
        productName,
        mobileNumber,
        email,
        userId,
        prasadId,
        address,
        totalAmount,
        quantity,
        paymentId,
        orderId,
        receiptId,
        bookingStatus,
        paymentStatus,
        paymentMethod,
        specialRequests
      } = req.body;
  
      console.log(userName,mobileNumber,prasadId,userId);
      
      // Basic validation
      if (!userName || !mobileNumber || !prasadId || !userId ) {
        return res.status(400).json({
          status: 'error',
          message: 'Missing required fields'
        });
      }
  
      // Verify Prasad exists
      const prasad = await Prasad.findById(prasadId);
      if (!prasad) {
        return res.status(404).json({
          status: 'error',
          message: 'Prasad item not found'
        });
      }
  
      const booking = new PrasadBooking({
        userId,
        userName,
        productName,
        mobileNumber,
        email,
        prasadId,
        address,
        quantity,
        totalAmount,
        status: 'pending',
        paymentStatus,
        paymentId,
        orderId,
        receiptId,
        bookingStatus,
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
  },
};

module.exports = { prasadController };