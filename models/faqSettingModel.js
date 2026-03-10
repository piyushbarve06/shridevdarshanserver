const mongoose = require('mongoose');

const faqSettingSchema = new mongoose.Schema({
  contentEnglish: {
    type: String,
    default: '',
    description: 'FAQ content in English (HTML)'
  },
  contentHindi: {
    type: String,
    default: '',
    description: 'FAQ content in Hindi (HTML)'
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

module.exports = mongoose.model('FaqSetting', faqSettingSchema);