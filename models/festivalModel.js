const mongoose = require('mongoose');

const festivalSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true
    },
    language: {
      type: String,
      enum: ['en', 'hi'],
      default: 'en'
    },
    festivals: [{
      title: {
        type: String,
        required: true
      },
      description: {
        type: String,
        required: true
      },
      image: {
        type: String
      }
    }],
    specialDayInfo: {
      type: String
    },
    recommendations: [String],
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
  }
);

const Festival = mongoose.model('festival', festivalSchema);
module.exports = Festival;
