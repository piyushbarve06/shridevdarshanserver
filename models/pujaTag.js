const mongoose = require('mongoose');

const pujaTagSchema = new mongoose.Schema({
  uid: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },
  color: {
    type: String,
    trim: true,
    default: '#FF6B35'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for better performance (name index is automatically created by unique: true)
pujaTagSchema.index({ isActive: 1 });

module.exports = mongoose.model('PujaTag', pujaTagSchema);