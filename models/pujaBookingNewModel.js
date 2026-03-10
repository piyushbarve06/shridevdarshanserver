const mongoose = require('mongoose');

const pujaBookingNewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'user',
      required: true
    },
    fullName: {
      type: String,
      required: true,
      trim: true
    },
    mobileNumber: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: false,
      trim: true,
      lowercase: true
    },
    pujaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'puja',
      required: true
    },
    pujaType: {
      type: String,
      required: true
    },
    preferredDate: {
      type: Date,
      required: true
    },
    preferredTime: {
      type: String,
      required: true
    },
    address: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'address',
      required: false
    },
    location: {
      local: {
        type: String,
      },
      type: {
        type: String,
      },
      coordinates: {
        type: [Number] // [longitude, latitude]
      }
    },
    additionalNotes: {
      type: String,
      required: false,
      trim: true
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'pending'
    },
    totalAmount: {
      type: Number,
      required: true,
      default: 0
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending'
    },
    paymentId: {
      type: String,
      required: false
    },
    orderId: {
      type: String,
    },
    receiptId: {
      type: String,
    },
    paymentMethod: {
      type: String,
      enum: ['online', 'wallet', 'cod'],
      default: 'online'
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
  },
  { strict: true }
);

// Create index for location-based queries
pujaBookingNewSchema.index({ location: '2dsphere' });

// Create index for efficient queries
pujaBookingNewSchema.index({ pujaId: 1, status: 1 });
pujaBookingNewSchema.index({ mobileNumber: 1 });
pujaBookingNewSchema.index({ preferredDate: 1 });

const PujaNewBooking = mongoose.model('pujaBookingnew', pujaBookingNewSchema);
module.exports = PujaNewBooking;