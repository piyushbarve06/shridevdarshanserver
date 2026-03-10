const mongoose = require('mongoose');

const quickAccessSchema = new mongoose.Schema(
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
    icon: {
      type: String,
      required: false,
    },
    link: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: false,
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

const QuickAccess = mongoose.model('quickAccess', quickAccessSchema);
module.exports = QuickAccess;