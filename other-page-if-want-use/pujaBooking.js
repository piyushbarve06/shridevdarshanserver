const mongoose = require('mongoose');

const pujaBookingSchema = new mongoose.Schema({
  uid: {
    type: String,
    required: true,
    unique: true
  },
  fullName: {
    type: String,
    required: true,
    trim: true
  },
  mobileNumber: {
    type: String,
    required: true,
    trim: true,
    match: [/^[6-9]\d{9}$/, 'Please enter a valid mobile number']
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  pujaId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Puja'
  },
  pujaType: {
    type: String,
    required: true,
    trim: true
  },
  preferredDate: {
    type: Date,
    required: true
  },
  preferredTime: {
    type: String,
    required: true,
    trim: true
  },
  address: {
    street: {
      type: String,
      required: true,
      trim: true
    },
    city: {
      type: String,
      required: true,
      trim: true
    },
    state: {
      type: String,
      required: true,
      trim: true
    },
    pincode: {
      type: String,
      required: true,
      trim: true,
      match: [/^\d{6}$/, 'Please enter a valid pincode']
    },
    landmark: {
      type: String,
      trim: true
    }
  },
  additionalNotes: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentId: {
    type: String,
    trim: true
  },
  totalAmount: {
    type: Number,
    min: 0
  },
  bookingType: {
    type: String,
    enum: ['inquiry', 'booking'],
    default: 'inquiry'
  },
  paymentMethod: {
    type: String,
    enum: ['online', 'cod'],
    required: function() {
      return this.bookingType === 'booking';
    }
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

// Index for better query performance
pujaBookingSchema.index({ mobileNumber: 1 });
pujaBookingSchema.index({ status: 1 });
pujaBookingSchema.index({ paymentStatus: 1 });
pujaBookingSchema.index({ preferredDate: 1 });
pujaBookingSchema.index({ createdAt: -1 });
pujaBookingSchema.index({ pujaId: 1 });
pujaBookingSchema.index({ bookingType: 1 });
pujaBookingSchema.index({ paymentMethod: 1 });
pujaBookingSchema.index({ isActive: 1 });

module.exports = mongoose.model('PujaBooking', pujaBookingSchema);