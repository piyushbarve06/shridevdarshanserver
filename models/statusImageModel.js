const mongoose = require('mongoose');

const statusImageSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: true,
    },
    statusNameEn: {
      type: String,
      required: true,
      minlength: 2,
    },
    statusNameHi: {
      type: String,
      required: true,
      minlength: 2,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'statusCategory',
      required: true,
    },
    imagePath: {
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

const StatusImage = mongoose.model('statusImage', statusImageSchema);
module.exports = StatusImage;