const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema(
  {
    userid: {
      type: String,
      required: false,
    },
    fullName: {
      type: String,
      required: true,
      trim: true
    },
    phonename: {
      type: Number,
      required: true,
    },
    addressdetails: {
      type: String,
      required: true,
      trim: true
    },
    landmark: {
      type: String,
      required: false,
      trim: true
    },
    pincode: {
      type: Number,
      required: true,
    },
    country: {
      type: String,
      required: false,
      default: "India"
    },
    city: {
      type: String,
      required: true,
    },
    state: {
      type: String,
      required: true,
    },
    addresstype: {
      type: String,
      enum: ['HOME', 'WORK', 'OTHER'],
      default: "HOME",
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

const Address = mongoose.model('address', addressSchema);
module.exports = Address;