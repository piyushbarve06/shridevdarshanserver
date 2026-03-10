const mongoose = require('mongoose');

const razorpaySettingsSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    trim: true
  },
  secretkey: {
    type: String,
    required: true,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
razorpaySettingsSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Ensure only one active Razorpay setting exists
razorpaySettingsSchema.pre('save', async function(next) {
  if (this.isActive) {
    await mongoose.model('RazorpaySettings').updateMany(
      { _id: { $ne: this._id } },
      { isActive: false }
    );
  }
  next();
});

const RazorpaySettings = mongoose.model('RazorpaySettings', razorpaySettingsSchema);

module.exports = RazorpaySettings;