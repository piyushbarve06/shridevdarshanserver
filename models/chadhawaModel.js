const mongoose = require('mongoose');

// Chadhawa Category Schema
const chaddhawaCategorySchema = new mongoose.Schema({
  uid: {
    type: String,
    required: true,
    unique: true,
    default: function() {
      return 'chadhawa_cat_' + new Date().getTime() + '_' + Math.random().toString(36).substr(2, 9);
    }
  },
  nameEnglish: {
    type: String,
    required: true,
    trim: true,
    unique: true,
    sparse: true
  },
  nameHindi: {
    type: String,
    required: true,
    trim: true,
    unique: true,
    sparse: true
  },
  image: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Chadhawa Offering Schema (nested)
const chadhawaOfferingSchema = new mongoose.Schema({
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
  },
  shortDescriptionEnglish: {
    type: String,
    trim: true,
    maxlength: 200
  },
  shortDescriptionHindi: {
    type: String,
    trim: true,
    maxlength: 200
  },
  descriptionEnglish: {
    type: String,
    trim: true
  },
  descriptionHindi: {
    type: String,
    trim: true
  },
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
  image: {
    type: String,
    trim: true
  },
  displayOrder: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { _id: true });

// Chadhawa Schema
const chadhawaSchema = new mongoose.Schema({
  uid: {
    type: String,
    required: true,
    unique: true,
    default: function() {
      return 'chadhawa_' + new Date().getTime() + '_' + Math.random().toString(36).substr(2, 9);
    }
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    required: true
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChadhawaCategory',
    required: true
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
  shortDescriptionEnglish: {
    type: String,
    trim: true,
    maxlength: 200
  },
  shortDescriptionHindi: {
    type: String,
    trim: true,
    maxlength: 200
  },
  locationEnglish: {
    type: String,
    trim: true
  },
  locationHindi: {
    type: String,
    trim: true
  },
  weekdays: {
    type: String,
    trim: true
  },
  images: [{
    type: String,
    trim: true
  }],
  offerings: [chadhawaOfferingSchema],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Create indexes for better query performance
chaddhawaCategorySchema.index({ nameEnglish: 1, isActive: 1 });
chaddhawaCategorySchema.index({ nameHindi: 1, isActive: 1 });

chadhawaSchema.index({ categoryId: 1, isActive: 1 });
chadhawaSchema.index({ nameEnglish: 1 });
chadhawaSchema.index({ nameHindi: 1 });
chadhawaSchema.index({ createdAt: -1 });

const ChadhawaCategory = mongoose.model('ChadhawaCategory', chaddhawaCategorySchema);
const Chadhawa = mongoose.model('Chadhawa', chadhawaSchema);

module.exports = { Chadhawa, ChadhawaCategory };