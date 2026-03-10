const mongoose = require('mongoose');

const jyotishacharyaSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'user',
      required: true
    },
    profileImage: {
      type: String,
      required: true
    },
    acharyaName: {
      type: String,
      required: true,
      trim: true
    },
    acharyaNameHindi: {
      type: String,
      required: false,
      trim: true
    },
    mobileNumber: {
      type: Number,
      required: true,
    },
    designation: {
      type: String,
      required: true,
      trim: true
    },
    designationHindi: {
      type: String,
      required: false,
      trim: true
    },
    languages: {
      type: [String],
      required: true
    },
    languagesHindi: {
      type: [String],
      required: false
    },
    experience: {
      type: Number,
      required: true,
      min: 0
    },
    consultationFee: {
      type: Number,
      required: true,
      min: 0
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
    availableServices: {
      type: [String],
      required: true
    },
    availableServicesHindi: {
      type: [String],
      required: false
    },
    isActive: {
      type: Boolean,
      default: true
    },
    isonline: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
  }
);

const Jyotishacharya = mongoose.model('Jyotishacharya', jyotishacharyaSchema);
module.exports = Jyotishacharya;
