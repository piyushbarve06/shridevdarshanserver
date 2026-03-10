const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'user',
      required: true,
      index: true,
    },

    itemType: {
      type: String,
      enum: [
        'product',
        'puja',
        'samuhikPuja',
        'prasad',
        'chadhawa',
        'sahitya',
        'astrologer',
      ],
      required: true,
      index: true,
    },

    itemId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },

    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },

    reviewText: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

// Prevent duplicate review by same user on same item
reviewSchema.index({ userId: 1, itemType: 1, itemId: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);
