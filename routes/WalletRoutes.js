const express = require('express');
const router = express.Router();
const {
  getWallet,
  addFundsToWallet,
  deductFromWallet,
  getTransactions
} = require('../controller/WalletController');

// Get wallet balance and transactions
router.post('/get', getWallet);

// Add funds to wallet (after payment)
router.post('/add-funds', addFundsToWallet);

// Deduct amount from wallet
router.post('/deduct', deductFromWallet);

// Get wallet transactions
router.get('/transactions/:userId', getTransactions);

module.exports = router;