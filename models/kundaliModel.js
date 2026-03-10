const mongoose = require('mongoose');

const kundaliSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: false,
      unique: true,
      sparse: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false
    },
    name: {
      type: String,
      required: true,
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
      required: true,
    },
    dateOfBirth: {
      type: Date,
      required: true,
    },
    timeOfBirth: {
      type: String, // HH:mm format
      required: true,
    },
    placeOfBirth: {
      type: String,
      required: true,
    },
    latitude: {
      type: Number,
      required: false,
    },
    longitude: {
      type: Number,
      required: false,
    },

    // The core AI-generated report (Flexible JSON structure)
    report: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },

    // Legacy support or simplified access
    isActive: {
      type: Boolean,
      default: true,
    },
    notes: String,
    consultantNotes: String,

    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true, strict: false }
);

// Index for faster queries
kundaliSchema.index({ userId: 1, createdAt: -1 });
kundaliSchema.index({ name: 1 });
kundaliSchema.index({ dateOfBirth: 1 });

module.exports = mongoose.model('Kundali', kundaliSchema);