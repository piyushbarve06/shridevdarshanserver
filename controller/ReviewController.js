const Review = require('../models/reviewModel');
const Product = require('../models/shopProductModel');
const Puja = require('../models/pujaModel');
const SamuhikPooja = require('../models/samuhikPoojaModel');
const { Prasad } = require('../models/prasadModel');
const { Chadhawa } = require('../models/chadhawaModel');
const { Sahitya } = require('../models/sahityaModel');

/**
 * ADD item to Review
 */
const addToReview = async (req, res) => {
  try {
    const { userId, itemId, itemType, rating, reviewText } = req.body;

    if (!userId || !itemId || !itemType || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
      });
    }

    const allowedTypes = [
      'product',
      'puja',
      'samuhikPuja',
      'prasad',
      'chadhawa',
      'sahitya',
      'astrologer',
    ];

    if (!allowedTypes.includes(itemType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid itemType',
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5',
      });
    }

    const review = await Review.create({
      userId,
      itemType,
      itemId,
      rating,
      reviewText,
    });

    return res.status(201).json({
      success: true,
      message: 'Review added successfully',
      data: review,
    });

  } catch (error) {
    // Duplicate review (unique index)
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'You have already reviewed this item',
      });
    }

    console.error('Add review error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

const getReview = async (req, res) => {
  try {
    const { itemType, itemId } = req.params; // ✅ use query

    if (!itemType) {
      return res.status(400).json({
        success: false,
        message: 'itemType is required',
      });
    }

    const allowedTypes = [
      'product',
      'puja',
      'samuhikPuja',
      'prasad',
      'chadhawa',
      'sahitya',
      'astrologer',
    ];

    if (!allowedTypes.includes(itemType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid itemType',
      });
    }

    const reviews = await Review.find({ itemType , itemId})
      .populate('userId', 'fullname')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Reviews fetched successfully',
      data: reviews,
    });

  } catch (error) {
    console.error('❌ Error fetching reviews:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch reviews',
      error: error.message,
    });
  }
};

module.exports = {
  addToReview,
  getReview
};
