const mongoose = require('mongoose');

const smsSettingsSchema = new mongoose.Schema({
  smssid: {
    type: String,
    required: true,
    trim: true
  },
  smstoken: {
    type: String,
    required: true,
    trim: true
  },
  smsfrom: {
    type: String,
    required: true,
    trim: true
  },
  provider: {
    type: String,
    default: 'twilio',
    enum: ['twilio', 'aws-sns', 'nexmo', 'other']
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
smsSettingsSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Ensure only one active SMS setting exists
smsSettingsSchema.pre('save', async function(next) {
  if (this.isActive) {
    await mongoose.model('SmsSettings').updateMany(
      { _id: { $ne: this._id } },
      { isActive: false }
    );
  }
  next();
});

const SmsSettings = mongoose.model('SmsSettings', smsSettingsSchema);

module.exports = SmsSettings;