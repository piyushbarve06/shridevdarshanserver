const mongoose = require('mongoose');

const shopCategorySchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: false,
      unique: true
    },
    // English Fields
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: false,
    },
    
    // Hindi Fields
    namehindi: {
      type: String,
      required: false,
    },
    descriptionhindi: {
      type: String,
      required: false,
    },
    
    // Category Details
    image: {
      type: String,
      required: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    }
  },
  {
    timestamps: true,
  }
);

// Generate unique UID before saving
shopCategorySchema.pre('save', function(next) {
  if (!this.uid) {
    this.uid = 'shop-cat-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  }
  next();
});

module.exports = mongoose.model("ShopCategory", shopCategorySchema);