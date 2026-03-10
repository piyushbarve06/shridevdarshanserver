const mongoose = require('mongoose');

const reviewsSettingsSchema = new mongoose.Schema(
  {
    devotees: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    },
    rating: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      max: 5
    },
    pujaDone: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    },
    talkToAstrologer: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    },
    kundaliServices: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    },
    spiritualProducts: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Ensure only one active reviews setting exists
reviewsSettingsSchema.pre('save', async function(next) {
  if (this.isActive) {
    await this.constructor.updateMany(
      { _id: { $ne: this._id } },
      { isActive: false }
    );
  }
  next();
});

const ReviewsSettings = mongoose.model('ReviewsSettings', reviewsSettingsSchema);

module.exports = ReviewsSettings;