const mongoose = require('mongoose');

const statusCategorySchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: true,
    },
    categoryNameEn: {
      type: String,
      required: true,
      minlength: 2,
    },
    categoryNameHi: {
      type: String,
      required: true,
      minlength: 2,
    },
    categoryStatus: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const StatusCategory = mongoose.model('statusCategory', statusCategorySchema);
module.exports = StatusCategory;