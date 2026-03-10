const ReviewsSettings = require('../models/reviewsSettingsModel');

// Get Reviews Settings
const getReviewsSettings = async (req, res) => {
  try {
    const settings = await ReviewsSettings.findOne({ isActive: true });
    
    if (!settings) {
      return res.status(404).json({
        success: false,
        message: 'Reviews settings not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Reviews settings retrieved successfully',
      data: settings
    });
  } catch (error) {
    console.error('Error fetching reviews settings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Create or Update Reviews Settings
const createOrUpdateReviewsSettings = async (req, res) => {
  try {
    const { devotees, rating, pujaDone, talkToAstrologer, kundaliServices, spiritualProducts } = req.body;

    // Validation
    if (devotees === undefined || rating === undefined || pujaDone === undefined || 
        talkToAstrologer === undefined || kundaliServices === undefined || 
        spiritualProducts === undefined) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    // Validate rating range
    if (rating < 0 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 0 and 5'
      });
    }

    // Validate non-negative integers
    if (devotees < 0 || pujaDone < 0 || talkToAstrologer < 0 || 
        kundaliServices < 0 || spiritualProducts < 0) {
      return res.status(400).json({
        success: false,
        message: 'All values must be non-negative'
      });
    }

    // Check if settings already exist
    let settings = await ReviewsSettings.findOne({ isActive: true });

    if (settings) {
      // Update existing settings
      settings.devotees = devotees;
      settings.rating = rating;
      settings.pujaDone = pujaDone;
      settings.talkToAstrologer = talkToAstrologer;
      settings.kundaliServices = kundaliServices;
      settings.spiritualProducts = spiritualProducts;
      
      await settings.save();

      res.status(200).json({
        success: true,
        message: 'Reviews settings updated successfully',
        data: settings
      });
    } else {
      // Create new settings
      const newSettings = new ReviewsSettings({
        devotees,
        rating,
        pujaDone,
        talkToAstrologer,
        kundaliServices,
        spiritualProducts,
        isActive: true
      });

      await newSettings.save();

      res.status(201).json({
        success: true,
        message: 'Reviews settings created successfully',
        data: newSettings
      });
    }
  } catch (error) {
    console.error('Error saving reviews settings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete Reviews Settings
const deleteReviewsSettings = async (req, res) => {
  try {
    const settings = await ReviewsSettings.findOneAndDelete({ isActive: true });

    if (!settings) {
      return res.status(404).json({
        success: false,
        message: 'Reviews settings not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Reviews settings deleted successfully',
      data: settings
    });
  } catch (error) {
    console.error('Error deleting reviews settings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  getReviewsSettings,
  createOrUpdateReviewsSettings,
  deleteReviewsSettings
};