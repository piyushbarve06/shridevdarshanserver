const mongoose = require('mongoose');

const samuhikpujaCategorySchema = new mongoose.Schema({
  uid: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  nameHindi: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true
  },
  image: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  sortOrder: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for better performance (name index is automatically created by unique: true)
samuhikpujaCategorySchema.index({ isActive: 1 });
samuhikpujaCategorySchema.index({ sortOrder: 1 });

module.exports = mongoose.model('SamhikPujaCategory', samuhikpujaCategorySchema);