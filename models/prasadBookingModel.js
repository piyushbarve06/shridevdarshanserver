const mongoose = require('mongoose');

const prasadBookingSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
      default: function() {
        return 'PB' + Date.now() + Math.floor(Math.random() * 1000);
      }
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'user',
      required: false
    },
    prasadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Prasad',
      required: true
    },
    userName: {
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
    productName: {
      type: String,
      required: true,
      trim: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    address: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'address',
      required: false
    },
    status: {
      type: String,
      enum: ['pending', 'delivered', 'cancelled', 'returned', 'on_the_way', 'not_delivered'],
      default: 'pending'
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending'
    },
    paymentId: {
      type: String
    },
    paymentMethod: {
      type: String,
      enum: ['online', 'wallet', 'cod'],
      default: 'online'
    },
    receiptId: {
      type: String,
      required: false
    },
    bookingStatus: {
      type: String,
      required: false
    },
    specialRequests: {
      type: String,
      required: false
    },
  },
  {
    timestamps: true
  }
);

// Indexes
prasadBookingSchema.index({ orderId: 1 });
prasadBookingSchema.index({ mobileNumber: 1 });
prasadBookingSchema.index({ status: 1 });
prasadBookingSchema.index({ createdAt: -1 });

const PrasadBooking = mongoose.model('PrasadBooking', prasadBookingSchema);

module.exports = { PrasadBooking };
