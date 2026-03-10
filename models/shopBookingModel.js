const mongoose = require('mongoose');

const shopBookingSchema = new mongoose.Schema({
  userUid: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    required: true
  },
  userMobile: {
    type: String,
    required: true,
  },
  userName: {
    type: String,
    required: true,
  },
  userEmail: {
    type: String,
  },
  cartId: {
    type: String,
  },
  items: [{
    productId: String,
    quantity: Number,
  }],
  deliveryAddress: {
    type: String,
  },
  totalAmount: {
    type: Number,
    required: true,
  },
  paymentId: {
    type: String,
    required: true,
  },
  orderId: {
    type: String,
  },
  receiptId: {
    type: String,
  },
  paymentMethod: {
    type: String,
    default: 'online',
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'paid',
  },
  orderStatus: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'confirmed',
  },
  trackingNumber: {
    type: String,
  },
  notes: {
    type: String,
  },
}, {
  timestamps: true,
});

// Add indexes for better query performance
shopBookingSchema.index({ userUid: 1, createdAt: -1 });
shopBookingSchema.index({ orderStatus: 1 });
shopBookingSchema.index({ paymentStatus: 1 });

module.exports = mongoose.model('ShopBooking', shopBookingSchema, 'shopbooking');