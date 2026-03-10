const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: false,
      unique: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    nameHindi: {
      type: String,
      required: false,
      trim: true
    },
    description: {
      type: String,
      required: false,
      trim: true
    },
    descriptionHindi: {
      type: String,
      required: false,
      trim: true
    },
    image: {
      type: String,
      required: false
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
  }
);

const Category = mongoose.model('categories', categorySchema);
module.exports = Category;