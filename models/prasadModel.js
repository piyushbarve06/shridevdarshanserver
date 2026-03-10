const mongoose = require('mongoose');

// Prasad Includes Schema (nested for dynamic includes)
const prasadIncludeSchema = new mongoose.Schema({
  _id: {
    type: mongoose.Schema.Types.ObjectId,
    default: () => new mongoose.Types.ObjectId()
  },
  nameEnglish: {
    type: String,
    required: true,
    trim: true
  },
  nameHindi: {
    type: String,
    required: true,
    trim: true
  }
}, { _id: true });

// Main Prasad Schema
const prasadSchema = new mongoose.Schema({
  uid: {
    type: String,
    required: true,
    unique: true,
    default: function() {
      return 'prasad_' + new Date().getTime() + '_' + Math.random().toString(36).substr(2, 9);
    }
  },
  nameEnglish: {
    type: String,
    required: true,
    trim: true
  },
  nameHindi: {
    type: String,
    required: true,
    trim: true
  },
  descriptionEnglish: {
    type: String,
    trim: true
  },
  descriptionHindi: {
    type: String,
    trim: true
  },
  highlightEnglish: {
    type: String,
    trim: true
  },
  highlightHindi: {
    type: String,
    trim: true
  },
  images: [{
    type: String,
    trim: true
  }],
  price: {
    type: Number,
    required: true,
    min: 0
  },
  discountType: {
    type: String,
    enum: ['fixed', 'percentage'],
    default: 'fixed'
  },
  discountValue: {
    type: Number,
    default: 0,
    min: 0
  },
  includeDelivery: {
    type: Boolean,
    default: false
  },
  includes: [prasadIncludeSchema],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Create indexes for better query performance
prasadSchema.index({ nameEnglish: 1, isActive: 1 });
prasadSchema.index({ nameHindi: 1, isActive: 1 });
prasadSchema.index({ isActive: 1 });
prasadSchema.index({ createdAt: -1 });

const Prasad = mongoose.model('Prasad', prasadSchema);

module.exports = { Prasad };