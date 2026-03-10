const mongoose = require('mongoose');

const samuhikPujaBookingSchema = new mongoose.Schema({
  uid: {
    type: String,
    required: true,
    unique: true
  },
  userUid: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    required: true
  },
  userMobile: {
    type: String,
    required: true,
    trim: true
  },
  userName: {
    type: String,
    trim: true
  },
  userEmail: {
    type: String,
    trim: true
  },
  samuhikPujaId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SamuhikPooja',
    required: true
  },
  samuhikPujaTitle: {
    type: String,
    required: true,
    trim: true
  },
  packageName: {
    type: String,
    trim: true
  },
  personCount: {
    type: Number,
    required: true,
    min: 1
  },
  packagePrice: {
    type: Number,
    required: true,
    min: 0
  },
  selectedOfferings: [{
    offeringId: String,
    offeringName: String,
    offeringPrice: Number
  }],
  memberNames: [{
    name: String,
    gotra: String,
  }],
  gotra: {
    type: String,
    trim: true
  },
  dontKnowGotra: {
    type: Boolean,
    default: false
  },
  whatsappNumber: {
    type: String,
    trim: true,
    match: [/^[6-9]\d{9}$/, 'Please enter a valid WhatsApp number']
  },
  wantsBlessingBox: {
    type: Boolean,
    default: false
  },
  blessingBoxAddressId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'address',
    required: false,
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  paymentId: {
    type: String,
    required: true,
    trim: true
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
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'paid'
  },
  bookingStatus: {
    type: String,
    enum: ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  pujaDate: {
    type: Date
  },
  pujaTime: {
    type: String,
    trim: true
  },
  specialNotes: {
    type: String,
    trim: true
  },
  assignedPandit: {
    type: String,
    trim: true
  },
  completedAt: {
    type: Date
  },
  cancelledAt: {
    type: Date
  },
  cancellationReason: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for better query performance
samuhikPujaBookingSchema.index({ userUid: 1 });
samuhikPujaBookingSchema.index({ userMobile: 1 });
samuhikPujaBookingSchema.index({ samuhikPujaId: 1 });
samuhikPujaBookingSchema.index({ bookingStatus: 1 });
samuhikPujaBookingSchema.index({ paymentStatus: 1 });
samuhikPujaBookingSchema.index({ createdAt: -1 });
samuhikPujaBookingSchema.index({ pujaDate: 1 });
samuhikPujaBookingSchema.index({ isActive: 1 });

module.exports = mongoose.model('SamuhikPujaBooking', samuhikPujaBookingSchema);