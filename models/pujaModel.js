const mongoose = require('mongoose');

const pujaSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: false,
      unique: true
    },
    // English Fields
    title: {
      type: String,
      required: true,
    },
    subtitle: {
      type: String,
      required: false,
    },
    description: {
      type: String,
      required: false,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PujaCategory',
      required: false,
    },
    duration: {
      type: String,
      required: false,
    },
    // Hindi Fields
    titlehindi: {
      type: String,
      required: false,
    },
    subtitlehindi: {
      type: String,
      required: false,
    },
    descriptionhindi: {
      type: String,
      required: false,
    },
    durationhindi: {
      type: String,
      required: false,
    },
    
    // Pricing and Commerce
    price: {
      type: Number,
      required: false,
      default: 0
    },
    discount: {
      type: Number,
      required: false,
      default: 0
    },
    
    // Metrics
    devoteeCount: {
      type: Number,
      required: false,
      default: 0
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
      default: 0
    },
    
    // Media and Tags
    tags: {
      type: Array,
      required: false,
    },
    images: {
      type: Array,
      required: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    }
  },
  {
    timestamps: true,
  }
);

const Puja = mongoose.model('puja', pujaSchema);
module.exports = Puja;