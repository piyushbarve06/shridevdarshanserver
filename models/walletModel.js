const mongoose = require('mongoose');

const walletTransactionSchema = new mongoose.Schema({
  transactionId: {
    type: String,
    required: true,
    // Removed unique: true - transactions are only unique per wallet, not globally
    // Duplicate prevention is handled in WalletController.js line 115
  },
  type: {
    type: String,
    enum: ['wallet_topup', 'puja_payment', 'refund', 'adjustment', 'shop_payment', 'prasad_payment', 'chadhawa_payment', 'samuhikpuja_payment'],
    default: 'wallet_topup',
  },
  description: {
    type: String,
    default: 'Wallet Transaction',
  },
  amount: {
    type: Number,
    required: true,
  },
  paymentId: {
    type: String,
    default: null,
  },
  orderId: {
    type: String,
    default: null,
  },
  status: {
    type: String,
    enum: ['Success', 'Failed', 'Pending'],
    default: 'Success',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const walletSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    unique: true,
  },
  phoneNumber: {
    type: String,
    required: true,
  },
  balance: {
    type: Number,
    default: 0.0,
  },
  totalAdded: {
    type: Number,
    default: 0.0,
  },
  totalUsed: {
    type: Number,
    default: 0.0,
  },
  transactions: [walletTransactionSchema],
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Update lastUpdated before saving
walletSchema.pre('save', function(next) {
  this.lastUpdated = Date.now();
  next();
});

module.exports = mongoose.model('Wallet', walletSchema);