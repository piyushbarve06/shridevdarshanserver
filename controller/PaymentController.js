const Razorpay = require('razorpay');
const crypto = require('crypto');
const RazorpaySettings = require('../models/razorpaySettingsModel');

// Initialize Razorpay instance (will be set dynamically)
let razorpayInstance = null;

// Get Razorpay instance with current settings
const getRazorpayInstance = async () => {
  try {
    if (!razorpayInstance) {
      const settings = await RazorpaySettings.findOne({ isActive: true });
      
      if (!settings) {
        throw new Error('No active Razorpay settings found');
      }
      
      razorpayInstance = new Razorpay({
        key_id: settings.key,
        key_secret: settings.secretkey
      });
      
      console.log('🔑 Razorpay instance initialized with key:', settings.key.substring(0, 10) + '...');
    }
    
    return razorpayInstance;
  } catch (error) {
    console.error('❌ Error initializing Razorpay instance:', error);
    throw error;
  }
};

// Create Razorpay order
const createOrder = async (req, res) => {
  try {
    const { amount, currency = 'INR', receipt, notes = {} } = req.body;
    
    // Validate required fields
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid amount is required'
      });
    }
    
    if (!receipt) {
      return res.status(400).json({
        success: false,
        message: 'Receipt ID is required'
      });
    }
    
    // Get Razorpay instance
    const razorpay = await getRazorpayInstance();
    
    // Create order options
    const orderOptions = {
      amount: parseInt(amount), // Amount in paise
      currency: currency,
      receipt: receipt,
      notes: notes
    };
    
    // Create order with Razorpay
    const order = await razorpay.orders.create(orderOptions);
    
    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
        status: order.status,
        created_at: order.created_at
      }
    });
    
  } catch (error) {
    console.error('❌ Error creating Razorpay order:', error);
    
    // Reset instance if there's an authentication error
    if (error.statusCode === 401) {
      razorpayInstance = null;
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to create order',
      error: error.message
    });
  }
};

// Verify payment signature
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    
    // Validate required fields
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Missing required payment verification data'
      });
    }
    
    // Get Razorpay settings for secret key
    const settings = await RazorpaySettings.findOne({ isActive: true });
    if (!settings) {
      return res.status(500).json({
        success: false,
        message: 'Razorpay configuration not found'
      });
    }
    
    // Create signature for verification
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', settings.secretkey)
      .update(body.toString())
      .digest('hex');
    
    // Verify signature
    const isAuthentic = expectedSignature === razorpay_signature;
    
    if (isAuthentic) {
      console.log('✅ Payment signature verified successfully');
      
      res.status(200).json({
        success: true,
        message: 'Payment verified successfully',
        data: {
          orderId: razorpay_order_id,
          paymentId: razorpay_payment_id,
          verified: true
        }
      });
    } else {
      console.log('❌ Payment signature verification failed');
      
      res.status(400).json({
        success: false,
        message: 'Invalid payment signature'
      });
    }
    
  } catch (error) {
    console.error('❌ Error verifying payment:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify payment',
      error: error.message
    });
  }
};

// Get payment details from Razorpay
const getPaymentDetails = async (req, res) => {
  try {
    const { paymentId } = req.params;
    
    if (!paymentId) {
      return res.status(400).json({
        success: false,
        message: 'Payment ID is required'
      });
    }
    
    console.log('🔍 Fetching payment details for:', paymentId);
    
    // Get Razorpay instance
    const razorpay = await getRazorpayInstance();
    
    // Fetch payment details
    const payment = await razorpay.payments.fetch(paymentId);
    
    console.log('✅ Payment details fetched successfully');
    
    res.status(200).json({
      success: true,
      message: 'Payment details retrieved successfully',
      data: {
        id: payment.id,
        entity: payment.entity,
        amount: payment.amount,
        currency: payment.currency,
        status: payment.status,
        order_id: payment.order_id,
        method: payment.method,
        created_at: payment.created_at,
        contact: payment.contact,
        email: payment.email
      }
    });
    
  } catch (error) {
    console.error('❌ Error fetching payment details:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment details',
      error: error.message
    });
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  getPaymentDetails
};