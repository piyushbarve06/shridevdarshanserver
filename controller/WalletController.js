const Wallet = require('../models/walletModel');

// Get or create wallet for user
const getOrCreateWallet = async (userId, phoneNumber) => {
  try {
    let wallet = await Wallet.findOne({ userId });
    
    if (!wallet) {
      // Create new wallet with ZERO balance (no initial funds)
      wallet = new Wallet({
        userId,
        phoneNumber,
        balance: 0.0,
        totalAdded: 0.0,
        totalUsed: 0.0,
        transactions: [] // Start with empty transactions
      });
      
      await wallet.save();
      console.log('✅ New wallet created for user:', userId);
    }
    
    return wallet;
  } catch (error) {
    console.error('❌ Error getting/creating wallet:', error);
    throw error;
  }
};

// Get wallet balance and transactions
const getWallet = async (req, res) => {
  try {
    const { userId, phoneNumber } = req.body;
    
    if (!userId || !phoneNumber) {
      return res.status(400).json({
        success: false,
        message: 'User ID and phone number are required'
      });
    }
    
    console.log('📱 Fetching wallet for user:', userId);
    
    const wallet = await getOrCreateWallet(userId, phoneNumber);
    
    res.status(200).json({
      success: true,
      message: 'Wallet fetched successfully',
      data: {
        userId: wallet.userId,
        phoneNumber: wallet.phoneNumber,
        balance: wallet.balance,
        totalAdded: wallet.totalAdded,
        totalUsed: wallet.totalUsed,
        transactions: wallet.transactions.reverse(), // Latest first
        lastUpdated: wallet.lastUpdated
      }
    });
    
  } catch (error) {
    console.error('❌ Error fetching wallet:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch wallet',
      error: error.message
    });
  }
};

// Add funds to wallet (after successful payment)
const addFundsToWallet = async (req, res) => {
  try {
    const { 
      userId, 
      phoneNumber, 
      amount, 
      paymentId, 
      orderId, 
      transactionId,
      description = 'Wallet Top-up',
      type
    } = req.body;
    
    // Validate required fields
    if (!userId || !phoneNumber || !amount || !transactionId) {
      return res.status(400).json({
        success: false,
        message: 'User ID, phone number, amount, and transaction ID are required'
      });
    }
    
    if (amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be greater than 0'
      });
    }

    // Get or create wallet
    let wallet = await getOrCreateWallet(userId, phoneNumber);
    
    // Check if transaction already exists (prevent duplicates)
    const existingTransaction = wallet.transactions.find(t => t.transactionId === transactionId);
    if (existingTransaction) {
      console.log('⚠️  Transaction already exists:', transactionId);
      return res.status(400).json({
        success: false,
        message: 'Transaction already processed'
      });
    }
    
    // Create transaction
    const transaction = {
      transactionId,
      type,
      description,
      amount: parseFloat(amount),
      paymentId,
      orderId,
      status: 'Success',
      createdAt: new Date()
    };
    
    // Update wallet
    wallet.balance = parseFloat(wallet.balance) + parseFloat(amount);
    wallet.totalAdded = parseFloat(wallet.totalAdded) + parseFloat(amount);
    wallet.transactions.push(transaction);
    
    await wallet.save();
    
    console.log('✅ Funds added successfully');
    console.log('   New Balance: ₹' + wallet.balance);
    
    res.status(200).json({
      success: true,
      message: 'Funds added successfully',
      data: {
        userId: wallet.userId,
        balance: wallet.balance,
        totalAdded: wallet.totalAdded,
        transaction: transaction
      }
    });
    
  } catch (error) {
    console.error('❌ Error adding funds:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add funds',
      error: error.message
    });
  }
};

// Deduct amount from wallet (for payments/bookings)
const deductFromWallet = async (req, res) => {
  try {
    const { 
      userId, 
      phoneNumber, 
      amount, 
      description = 'Payment',
      transactionId,
      orderId,
      type
    } = req.body;
    
    // Validate required fields
    if (!userId || !phoneNumber || !amount) {
      return res.status(400).json({
        success: false,
        message: 'User ID, phone number, and amount are required'
      });
    }
    
    if (amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be greater than 0'
      });
    }
    
    // Get wallet
    const wallet = await Wallet.findOne({ userId });
    
    if (!wallet) {
      return res.status(404).json({
        success: false,
        message: 'Wallet not found'
      });
    }
    
    // Check sufficient balance
    if (wallet.balance < amount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient wallet balance'
      });
    }
    
    // Create transaction
    const transaction = {
      transactionId: transactionId || `TXN${Date.now()}`,
      type,
      description,
      amount: -parseFloat(amount),
      orderId,
      status: 'Success',
      createdAt: new Date()
    };
    
    // Update wallet
    wallet.balance = parseFloat(wallet.balance) - parseFloat(amount);
    wallet.totalUsed = parseFloat(wallet.totalUsed) + parseFloat(amount);
    wallet.transactions.push(transaction);
    
    await wallet.save();
    
    res.status(200).json({
      success: true,
      message: 'Amount deducted successfully',
      data: {
        userId: wallet.userId,
        balance: wallet.balance,
        totalUsed: wallet.totalUsed,
        transaction: transaction
      }
    });
    
  } catch (error) {
    console.error('❌ Error deducting from wallet:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to deduct from wallet',
      error: error.message
    });
  }
};

// Get wallet transactions
const getTransactions = async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }
    
    console.log('📊 Fetching transactions for user:', userId);
    
    const wallet = await Wallet.findOne({ userId });
    
    if (!wallet) {
      return res.status(404).json({
        success: false,
        message: 'Wallet not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Transactions fetched successfully',
      data: {
        userId: wallet.userId,
        transactions: wallet.transactions.reverse(), // Latest first
        count: wallet.transactions.length
      }
    });
    
  } catch (error) {
    console.error('❌ Error fetching transactions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transactions',
      error: error.message
    });
  }
};

module.exports = {
  getWallet,
  addFundsToWallet,
  deductFromWallet,
  getTransactions,
  getOrCreateWallet
};