const mongoose = require('mongoose');

const rashifalSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      enum: ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'],
      required: true
    },
    name: {
      type: String,
      enum: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'],
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    language: {
      type: String,
      enum: ['en', 'hi'],
      default: 'en'
    },
    predictionen: {
      type: mongoose.Schema.Types.Mixed,
      required: false,
    },
    predictionhi: {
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

const Rashifal = mongoose.model('rashifal', rashifalSchema);
module.exports = Rashifal;
