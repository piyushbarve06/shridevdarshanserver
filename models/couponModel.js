const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    nameHindi: {
      type: String,
      required: false,
      trim: true
    },
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true
    },
    discountType: {
      type: String,
      enum: ['percent', 'flat'],
      required: true,
      default: 'flat'
    },
    discount: {
      type: Number,
      required: true,
      min: 0
    },
    minAmount: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    },
    isActive: {
      type: Boolean,
      default: true
    },
    couponFor: {
      type: String,
      enum: ['shop', 'puja', 'samuhikpuja', 'prasad', 'chadhava'],
      required: true
    },
  },
  {
    timestamps: true,
  }
);

const Coupon = mongoose.model('coupons', couponSchema);
module.exports = Coupon;
