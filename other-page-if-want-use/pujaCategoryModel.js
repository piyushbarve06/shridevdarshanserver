const mongoose = require('mongoose');

const pujaCategorySchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: false,
      unique: true
    },
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: false,
    },
    image: {
      type: String,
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

const PujaCategory = mongoose.model('pujaCategory', pujaCategorySchema);
module.exports = PujaCategory;