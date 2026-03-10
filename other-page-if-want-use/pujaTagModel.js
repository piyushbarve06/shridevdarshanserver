const mongoose = require('mongoose');

const pujaTagSchema = new mongoose.Schema(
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
    color: {
      type: String,
      required: false,
      default: '#007bff'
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

const PujaTag = mongoose.model('pujaTag', pujaTagSchema);
module.exports = PujaTag;