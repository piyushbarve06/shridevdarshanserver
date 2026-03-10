const mongoose = require('mongoose');

const pujaNotesSettingsSchema = new mongoose.Schema({
  uid: {
    type: String,
    default: function() {
      return Math.floor(Math.random() * 10000000).toString();
    }
  },
  notesEnglish: {
    type: String,
    required: true,
    default: ''
  },
  notesHindi: {
    type: String, 
    required: true,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastModified: {
    type: Date,
    default: Date.now
  }
});

pujaNotesSettingsSchema.pre('save', function(next) {
  this.lastModified = new Date();
  next();
});

module.exports = mongoose.model('PujaNotesSettings', pujaNotesSettingsSchema);