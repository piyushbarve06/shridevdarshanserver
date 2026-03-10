const Cart = require('../models/cartModel');
const ShopProduct = require('../models/shopProductModel');

// Get user's cart
const getCart = async (req, res) => {
  try {
    const userId = req.query.userId;
    
    if (!userId) {
      return res.status(400).json({
        status: 'error',
        message: 'User ID is required'
      });
    }

    let cart = await Cart.findOne({ userId }).populate({
      path: 'items.productId',
      model: 'ShopProduct'
    });

    // If cart doesn't exist, create an empty one
    if (!cart) {
      cart = new Cart({
        userId,
        items: [],
        totalItems: 0,
        totalPrice: 0
      });
      await cart.save();
    }

    // Calculate total price from populated products
    let totalPrice = 0;
    const validItems = cart.items.filter(item => item.productId != null);
    
    validItems.forEach(item => {
      if (item.productId && item.productId.price) {
        const itemPrice = item.productId.price * item.quantity;
        totalPrice += itemPrice;
      }
    });

    cart.totalPrice = totalPrice;
    cart.totalItems = validItems.reduce((sum, item) => sum + item.quantity, 0);

    res.status(200).json({
      status: 'success',
      message: 'Cart retrieved successfully',
      data: cart
    });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to get cart'
    });
  }
};

const getCarts = async (req, res) => {
  try {
    // const userId = req.user._id; // ✅ from JWT middleware
    const {userId} = req.body;

    if (!userId) {
      return res.status(401).json({
        status: 'error',
        message: 'Unauthorized'
      });
    }

    let cart = await Cart.findOne({ userId });

    // ✅ If no cart, create new
    if (!cart) {
      cart = new Cart({
        userId,
        items: [],
      });
      await cart.save();
    }

    // ✅ Populate AFTER save
    await cart.populate({
      path: 'items.productId',
      model: 'ShopProduct'
    });

    // ✅ Calculate totals safely
    // Calculate total price from populated products
    let totalPrice = 0;
    const validItems = cart.items.filter(item => item.productId != null);
    
    validItems.forEach(item => {
      if (item.productId && item.productId.price) {
        const itemPrice = item.productId.price * item.quantity;
        totalPrice += itemPrice;
      }
    });

    cart.totalPrice = totalPrice;
    cart.totalItems = validItems.reduce((sum, item) => sum + item.quantity, 0);

    const formattedCart = {
    ...cart.toObject(),
    items: cart.items.map(item => ({
      _id: item._id,
      quantity: item.quantity,
      productId: item.productId?._id || null, // ✅ ID only
      product: item.productId || null         // ✅ full product
    }))
  };

    res.status(200).json({
      status: 'success',
      message: 'Cart retrieved successfully',
      data: formattedCart
    });

  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get cart'
    });
  }
};

// Add item to cart
const addToCart = async (req, res) => {
  try {
    const { userId, productId, quantity = 1 } = req.body;

    if (!userId || !productId) {
      return res.status(400).json({
        status: 'error',
        message: 'User ID and Product ID are required'
      });
    }

    // Verify product exists
    const product = await ShopProduct.findById(productId);
    if (!product) {
      return res.status(404).json({
        status: 'error',
        message: 'Product not found'
      });
    }

    // Find or create cart
    let cart = await Cart.findOne({ userId });
    
    if (!cart) {
      cart = new Cart({
        userId,
        items: []
      });
    }

    // Check if product already exists in cart
    const existingItemIndex = cart.items.findIndex(
      item => item.productId.toString() === productId
    );

    if (existingItemIndex > -1) {
      // Update quantity
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      // Add new item
      cart.items.push({ productId, quantity });
    }

    // Calculate totals
    cart.calculateTotals();
    await cart.save();

    // Populate product details
    await cart.populate({
      path: 'items.productId',
      model: 'ShopProduct'
    });

    res.status(200).json({
      status: 'success',
      message: 'Item added to cart successfully',
      data: cart
    });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to add item to cart'
    });
  }
};

// Update cart item quantity
const updateCartItem = async (req, res) => {
  try {
    const { userId, productId, quantity } = req.body;

    if (!userId || !productId || quantity === undefined) {
      return res.status(400).json({
        status: 'error',
        message: 'User ID, Product ID, and quantity are required'
      });
    }

    if (quantity < 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Quantity cannot be negative'
      });
    }

    const cart = await Cart.findOne({ userId });
    
    if (!cart) {
      return res.status(404).json({
        status: 'error',
        message: 'Cart not found'
      });
    }

    const itemIndex = cart.items.findIndex(
      item => item.productId.toString() === productId
    );

    if (itemIndex === -1) {
      return res.status(404).json({
        status: 'error',
        message: 'Item not found in cart'
      });
    }

    if (quantity === 0) {
      // Remove item if quantity is 0
      cart.items.splice(itemIndex, 1);
    } else {
      // Update quantity
      cart.items[itemIndex].quantity = quantity;
    }

    // Calculate totals
    cart.calculateTotals();
    await cart.save();

    // Populate product details
    await cart.populate({
      path: 'items.productId',
      model: 'ShopProduct'
    });

    res.status(200).json({
      status: 'success',
      message: 'Cart updated successfully',
      data: cart
    });
  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to update cart'
    });
  }
};

const updateFullCartItem = async (req, res) => {
  try {
    const { userId, cartData} = req.body;

    if (!userId || !cartData) {
      return res.status(400).json({
        status: 'error',
        message: 'User ID, cartData are required'
      });
    }

    const cart = await Cart.findOne({ userId });
    
    if (!cart) {
      return res.status(404).json({
        status: 'error',
        message: 'Cart not found'
      });
    }

    cart.items = cartData;

    // Calculate totals
    await cart.save();


    res.status(200).json({
      status: 'success',
      message: 'Cart updated successfully',
      data: cart
    });
  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to update cart'
    });
  }
};

// Remove item from cart
const removeFromCart = async (req, res) => {
  try {
    const { userId, productId } = req.body;

    if (!userId || !productId) {
      return res.status(400).json({
        status: 'error',
        message: 'User ID and Product ID are required'
      });
    }

    const cart = await Cart.findOne({ userId });
    
    if (!cart) {
      return res.status(404).json({
        status: 'error',
        message: 'Cart not found'
      });
    }

    // Remove item
    cart.items = cart.items.filter(
      item => item.productId.toString() !== productId
    );

    // Calculate totals
    cart.calculateTotals();
    await cart.save();

    // Populate product details
    await cart.populate({
      path: 'items.productId',
      model: 'ShopProduct'
    });

    res.status(200).json({
      status: 'success',
      message: 'Item removed from cart successfully',
      data: cart
    });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to remove item from cart'
    });
  }
};

// Clear cart
const clearCart = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        status: 'error',
        message: 'User ID is required'
      });
    }

    const cart = await Cart.findOne({ userId });
    
    if (!cart) {
      return res.status(404).json({
        status: 'error',
        message: 'Cart not found'
      });
    }

    cart.items = [];
    cart.totalItems = 0;
    cart.totalPrice = 0;
    await cart.save();

    res.status(200).json({
      status: 'success',
      message: 'Cart cleared successfully',
      data: cart
    });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to clear cart'
    });
  }
};

module.exports = {
  getCart,
  getCarts,
  addToCart,
  updateCartItem,
  updateFullCartItem,
  removeFromCart,
  clearCart
};