const mongoose = require('mongoose');

const policiesSettingSchema = new mongoose.Schema({
  contentEnglish: {
    type: String,
    default: '',
    description: 'Policies content in English (HTML)'
  },
  contentHindi: {
    type: String,
    default: '',
    description: 'Policies content in Hindi (HTML)'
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

module.exports = mongoose.model('PoliciesSetting', policiesSettingSchema);