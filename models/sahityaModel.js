const mongoose = require('mongoose');

// Sahitya Category Schema
const sahityaCategorySchema = new mongoose.Schema({
  uid: {
    type: String,
    required: true,
    unique: true,
    default: function() {
      return 'sahitya_cat_' + new Date().getTime() + '_' + Math.random().toString(36).substr(2, 9);
    }
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  nameHindi: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  descriptionHindi: {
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

// Sahitya Schema
const sahityaSchema = new mongoose.Schema({
  uid: {
    type: String,
    required: true,
    unique: true,
    default: function() {
      return 'sahitya_' + new Date().getTime() + '_' + Math.random().toString(36).substr(2, 9);
    }
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  titleHindi: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  descriptionHindi: {
    type: String,
    trim: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SahityaCategory',
    required: true
  },
  author: {
    type: String,
    trim: true
  },
  authorHindi: {
    type: String,
    trim: true
  },
  content: [{
    title: {
      type: String,
      trim: true
    },
    titleHindi: {
      type: String,
      trim: true
    },
    description: {
      type: String,
      trim: true
    },
    descriptionHindi: {
      type: String,
      trim: true
    }
  }],
  // Keep legacy content fields for backward compatibility
  contentText: {
    type: String,
    trim: true
  },
  contentTextHindi: {
    type: String,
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
  videos: [{
    type: String,
    trim: true
  }],
  audioFiles: [{
    type: String,
    trim: true
  }],
  downloadUrl: {
    type: String,
    trim: true
  },
  views: {
    type: Number,
    default: 0
  },
  likes: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  publishedDate: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Create indexes for better query performance
sahityaCategorySchema.index({ name: 1, isActive: 1 });
sahityaSchema.index({ title: 1, category: 1, isActive: 1 });
sahityaSchema.index({ publishedDate: -1 });

const SahityaCategory = mongoose.model('SahityaCategory', sahityaCategorySchema);
const Sahitya = mongoose.model('Sahitya', sahityaSchema);

module.exports = { Sahitya, SahityaCategory };