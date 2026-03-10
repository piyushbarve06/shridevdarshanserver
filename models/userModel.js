const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: false,
    },
    mobile: {
      type: String,
      required: true,
      validate: {
        validator: function(v) {
          return /^\d{10}$/.test(v);
        },
        message: 'Mobile number must be exactly 10 digits'
      }
    },
    email: {
      type: String,
      required: false,
      sparse: true,
      validate: {
        validator: function(v) {
          return !v || /^\S+@\S+\.\S+$/.test(v);
        },
        message: 'Please enter a valid email address'
      }
    },
    fullname: {
      type: String,
      required: false,
      trim: true
    },
    username: {
      type: String,
      required: false,
      trim: true
    },
    password: {
      type: String,
      required: false,
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      required: false
    },
    dateOfBirth: {
      type: Date,
      required: false
    },
    profileImage: {
      type: String,
      required: false
    },
    // Address fields for delivery
    address: {
      pincode: {
        type: String,
        required: false,
        trim: true
      },
      houseNo: {
        type: String,
        required: false,
        trim: true
      },
      road: {
        type: String,
        required: false,
        trim: true
      },
      area: {
        type: String,
        required: false,
        trim: true
      },
      locality: {
        type: String,
        required: false,
        trim: true
      },
      city: {
        type: String,
        required: false,
        trim: true
      },
      state: {
        type: String,
        required: false,
        trim: true
      }
    },
    isActive: {
      type: Boolean,
      default: true
    },
    isAcharya: {
      type: Boolean,
      default: false
    },
    lastLogin: {
      type: Date,
      default: Date.now
    },
    // Notification settings
    notificationReminder: {
      type: Boolean,
      default: false
    },
    dainikPanchangAlert: {
      type: Boolean,
      default: true
    },
    orderUpdates: {
      type: Boolean,
      default: true
    },
    // Daily horoscope reminder settings
    rashiFalReminder: {
      type: Boolean,
      default: false
    },
    rashiFalReminderTime: {
      type: String,
      required: false
    },
    selectedRashi: {
      type: String,
      required: false
    },
    // App theme preference
    selectedTheme: {
      type: String,
      default: 'System default',
      required: false
    },
    chatIds: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Chat",
    }],
    couponId: [
      {
        coupon: { type: String },
        usedCount: { type: Number, default: 0 },
      }
    ]
  },
  {
    timestamps: true,
  }
);

// Index for better query performance
userSchema.index({ mobile: 1 }, { unique: true });
userSchema.index({ email: 1 }, { unique: true, sparse: true });
userSchema.index({ uid: 1 }, { unique: true, sparse: true });

// Pre-save middleware to ensure mobile uniqueness
userSchema.pre('save', async function(next) {
  if (this.isModified('mobile')) {
    const existingUser = await mongoose.model('user').findOne({ 
      mobile: this.mobile, 
      _id: { $ne: this._id } 
    });
    if (existingUser) {
      const error = new Error('Mobile number already exists. One mobile number can only have one account.');
      error.code = 'DUPLICATE_MOBILE';
      return next(error);
    }
  }
  next();
});

// Pre-update middleware to ensure mobile uniqueness
userSchema.pre('findOneAndUpdate', async function(next) {
  const update = this.getUpdate();
  if (update.mobile || (update.$set && update.$set.mobile)) {
    const mobile = update.mobile || update.$set.mobile;
    const existingUser = await mongoose.model('user').findOne({ 
      mobile: mobile,
      _id: { $ne: this.getQuery()._id }
    });
    if (existingUser) {
      const error = new Error('Mobile number already exists. One mobile number can only have one account.');
      error.code = 'DUPLICATE_MOBILE';
      return next(error);
    }
  }
  next();
});

const user = mongoose.model('user', userSchema);
module.exports = user;
