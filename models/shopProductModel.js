const mongoose = require('mongoose');

const shopProductSchema = new mongoose.Schema(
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
    shortDescription: {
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
    shortDescriptionhindi: {
      type: String,
      required: false,
    },
    
    // Product Details
    category: {
      type: String,
      required: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ShopCategory',
      required: false,
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    discountedPrice: {
      type: Number,
      required: false,
      min: 0
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    },
    sku: {
      type: String,
      required: false,
    },
    
    // Media
    images: [{
      type: String,
      required: false,
    }],
    videos: [{
      url: String,
      title: String,
      description: String
    }],
    
    // Product Features
    isActive: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isDigital: {
      type: Boolean,
      default: false,
    },
    
    // SEO & Additional
    tags: [{
      type: String
    }],
    weight: {
      type: Number,
      required: false,
    },
    dimensions: {
      length: Number,
      width: Number,
      height: Number
    },
    
    // Descriptions Arrays (matching frontend interface)
    descriptionsEnglish: [{
      id: String,
      content: String
    }],
    descriptionsHindi: [{
      id: String,
      content: String
    }],
    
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
shopProductSchema.pre('save', function(next) {
  if (!this.uid) {
    this.uid = 'shop-prod-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  }
  next();
});

// Virtual for discounted price calculation
shopProductSchema.virtual('hasDiscount').get(function() {
  return this.discountedPrice && this.discountedPrice < this.price;
});

shopProductSchema.virtual('discountPercentage').get(function() {
  if (this.hasDiscount) {
    return Math.round(((this.price - this.discountedPrice) / this.price) * 100);
  }
  return 0;
});

shopProductSchema.set('toJSON', { virtuals: true });
shopProductSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model("ShopProduct", shopProductSchema);