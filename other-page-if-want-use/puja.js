const mongoose = require('mongoose');

const pujaSchema = new mongoose.Schema({
  uid: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  subtitle: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  
  // Hindi Fields
  titlehindi: {
    type: String,
    required: false,
    trim: true
  },
  subtitlehindi: {
    type: String,
    required: false,
    trim: true
  },
  descriptionhindi: {
    type: String,
    required: false,
    trim: true
  },
  categoryhindi: {
    type: String,
    required: false,
    trim: true
  },
  durationhindi: {
    type: String,
    required: false,
    trim: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  images: [{
    type: String,
    trim: true
  }],
  price: {
    type: Number,
    required: true,
    min: 0
  },
  discount: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  finalPrice: {
    type: Number,
    min: 0,
    default: function() {
      if (this.discount > 0) {
        return this.price - (this.price * this.discount / 100);
      }
      return this.price;
    }
  },
  
  // Metrics
  devoteeCount: {
    type: Number,
    required: false,
    default: 0,
    min: 0
  },
  rating: {
    type: Number,
    required: false,
    default: 0.0,
    min: 0,
    max: 5
  },
  poojaCount: {
    type: Number,
    required: false,
    default: 0,
    min: 0
  },
  duration: {
    type: String,
    trim: true
  },
  pujaDate: {
    type: Date,
    required: false
  },
  pujaTime: {
    type: String,
    trim: true,
    required: false
  },
  perPersonPrice: {
    type: Number,
    required: false,
    min: 0,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  requirements: [{
    type: String,
    trim: true
  }],
  benefits: [{
    type: String,
    trim: true
  }],
  includedItems: [{
    type: String,
    trim: true
  }],
  excludedItems: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Calculate final price before saving
pujaSchema.pre('save', function(next) {
  if (this.discount > 0) {
    this.finalPrice = this.price - (this.price * this.discount / 100);
  } else {
    this.finalPrice = this.price;
  }
  next();
});

// Calculate final price before updating
pujaSchema.pre('findOneAndUpdate', function(next) {
  const update = this.getUpdate();
  if (update.price !== undefined || update.discount !== undefined) {
    const price = update.price || 0;
    const discount = update.discount || 0;
    if (discount > 0) {
      update.finalPrice = price - (price * discount / 100);
    } else {
      update.finalPrice = price;
    }
  }
  next();
});

// Index for better search performance
pujaSchema.index({ title: 'text', description: 'text', category: 'text', tags: 'text' });
pujaSchema.index({ category: 1 });
pujaSchema.index({ isActive: 1 });
pujaSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Puja', pujaSchema);