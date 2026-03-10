const mongoose = require('mongoose');

const acharyaSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: false,
      unique: true
    },
    acharyaName: {
      type: String,
      required: true,
      trim: true
    },
    acharayanamehindi: {
      type: String,
      required: false,
      trim: true
    },
    acharyaAge: {
      type: Number,
      required: false,
      min: 18,
      max: 100
    },
    acharyaMandir: {
      type: String,
      required: false,
      trim: true
    },
    acharyamandirhindi: {
      type: String,
      required: false,
      trim: true
    },
    acharyaLocation: {
      type: String,
      required: false,
      trim: true
    },
    acharyalocationhindi: {
      type: String,
      required: false,
      trim: true
    },
    acharyaExperience: {
      type: Number,
      required: true,
      min: 0,
      max: 50
    },
    acharyaImage: {
      type: String,
      required: true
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

const Acharya = mongoose.model('acharya', acharyaSchema);
module.exports = Acharya;