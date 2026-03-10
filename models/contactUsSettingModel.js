const mongoose = require('mongoose');

const contactUsSettingSchema = new mongoose.Schema({
  contentEnglish: {
    type: String,
    default: '',
    description: 'Contact Us content in English (HTML)'
  },
  contentHindi: {
    type: String,
    default: '',
    description: 'Contact Us content in Hindi (HTML)'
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

module.exports = mongoose.model('ContactUsSetting', contactUsSettingSchema);