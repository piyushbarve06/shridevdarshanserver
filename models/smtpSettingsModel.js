const mongoose = require('mongoose');

const smtpSettingsSchema = new mongoose.Schema({
  fromname: {
    type: String,
    required: true,
    trim: true
  },
  fromemail: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  smtphost: {
    type: String,
    required: true,
    trim: true
  },
  protocol: {
    type: String,
    required: true,
    trim: true,
    default: 'smtp'
  },
  smtpport: {
    type: String,
    required: true,
    trim: true
  },
  smtpusername: {
    type: String,
    required: true,
    trim: true
  },
  smtppassword: {
    type: String,
    required: true,
    trim: true
  },
  mailtype: {
    type: String,
    required: true,
    enum: ['html', 'text'],
    default: 'html'
  },
  charset: {
    type: String,
    required: true,
    default: 'utf-8'
  },
  smtptimeout: {
    type: String,
    required: true,
    default: '30'
  },
  smtpcrypto: {
    type: String,
    required: true,
    enum: ['ssl', 'tls', 'none'],
    default: 'tls'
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
smtpSettingsSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Ensure only one active SMTP setting exists
smtpSettingsSchema.pre('save', async function(next) {
  if (this.isActive) {
    await mongoose.model('SmtpSettings').updateMany(
      { _id: { $ne: this._id } },
      { isActive: false }
    );
  }
  next();
});

const SmtpSettings = mongoose.model('SmtpSettings', smtpSettingsSchema);

module.exports = SmtpSettings;