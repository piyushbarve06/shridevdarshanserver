const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: false,
      unique: true
    },
    title: {
      type: String,
      required: true,
    },
    titlehindi: {
      type: String,
      required: false,
    },
    subtitle: {
      type: String,
      required: false,
    },
    subtitlehindi: {
      type: String,
      required: false,
    },
    image: {
      type: String,
      required: true,
    },
    link: {
      type: String,
      required: false,
    },
    position: {
      type: String,
      enum: ['top', 'middle', 'bottom', 'sidebar'],
      default: 'top'
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true,
  }
);

const Banner = mongoose.model('banner', bannerSchema);
module.exports = Banner;