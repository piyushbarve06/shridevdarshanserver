const mongoose = require('mongoose');

const panchangSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: false,
      unique: true
    },
    date: {
      type: String,
      required: true,
    },
    city: {
      type: String,
      required: false,
      trim: true
    },
    lang: {
      type: String,
      required: false,
      trim: true
    },
    panchangDataen: {
      type: mongoose.Schema.Types.Mixed,
      required: false,
    },
    chugadiya: {
      type: mongoose.Schema.Types.Mixed,
      required: false,
    },
    vedic: {
      type: mongoose.Schema.Types.Mixed,
      required: false,
    },
    muhurat: {
      type: mongoose.Schema.Types.Mixed,
      required: false,
    },
    tithidetails: {
      type: mongoose.Schema.Types.Mixed,
      required: false,
    },
    samvatinfo: {
      type: mongoose.Schema.Types.Mixed,
      required: false,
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

const Panchang = mongoose.model('panchang', panchangSchema);
module.exports = Panchang;