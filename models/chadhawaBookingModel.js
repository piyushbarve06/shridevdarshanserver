const mongoose = require('mongoose');

const chadhawaBookingSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    uid: {
      type: String,
      required: false,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'user',
      required: false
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
    chadawaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Chadhawa',
      required: true
    },
    offerings: [
      {
        offeringId: {
          type: String,
          required: true
        },
        nameEnglish: {
          type: String,
          required: true
        },
        nameHindi: {
          type: String,
          required: true
        },
        price: {
          type: Number,
          required: true
        },
        quantity: {
          type: Number,
          required: true,
          min: 1
        }
      }
    ],
    offeringDate: {
      type: Date,
      required: false
    },
    address: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'address',
      required: false
    },
    status: {
      type: String,
      enum: ['pending', 'on_the_way', 'delivered', 'not_delivered', 'returned', 'cancelled'],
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
    receiptId: {
      type: String,
      required: false
    },
    paymentMethod: {
      type: String,
      enum: ['online', 'wallet', 'cod'],
      default: 'online'
    },
    specialRequests: {
      type: String,
      required: false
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

// Create index for efficient queries
chadhawaBookingSchema.index({ mobileNumber: 1 });
chadhawaBookingSchema.index({ orderId: 1 });
chadhawaBookingSchema.index({ status: 1 });
chadhawaBookingSchema.index({ chadawaId: 1 });

const ChadhawaBooking = mongoose.model('ChadhawaBooking', chadhawaBookingSchema);
module.exports = ChadhawaBooking;
