const Wishlist = require('../models/wishlistModel');
const Product = require('../models/shopProductModel');
const Puja = require('../models/pujaModel');
const SamuhikPooja = require('../models/samuhikPoojaModel');
const { Prasad } = require('../models/prasadModel');
const { Chadhawa } = require('../models/chadhawaModel');
const { Sahitya } = require('../models/sahityaModel');

/**
 * ADD item to wishlist
 */
const addToWishlist = async (req, res) => {
  try {
    const { userId, itemId, itemType } = req.body;

    // Validation
    if (!userId || !Array.isArray(itemId) || !itemType) {
      return res.status(400).json({
        success: false,
        message: 'userId, itemType and itemId array are required',
      });
    }

    const allowedTypes = [
      'productId',
      'pujaId',
      'samuhikPujaId',
      'prasadId',
      'chadhawaId',
      'sahityaId',
    ];

    if (!allowedTypes.includes(itemType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid itemType',
      });
    }

    let wishlist = await Wishlist.findOne({ userId });

    // 🆕 Create wishlist if not exists
    if (!wishlist) {
      wishlist = new Wishlist({
        userId,
        [itemType]: itemId.map(String), // can be empty []
      });

      await wishlist.save();

      return res.status(201).json({
        success: true,
        message: 'Wishlist created',
        data: wishlist,
      });
    }

    // Ensure array exists
    if (!Array.isArray(wishlist[itemType])) {
      wishlist[itemType] = [];
    }

    // 🧹 CASE 1: itemId is empty → FULL RESET
    if (itemId.length === 0) {
      wishlist[itemType] = [];
      await wishlist.save();

      return res.status(200).json({
        success: true,
        message: 'Wishlist cleared successfully',
        data: wishlist,
      });
    }

    // 🔁 CASE 2: TOGGLE logic
    const currentSet = new Set(wishlist[itemType].map(String));

    itemId.forEach(id => {
      const strId = String(id);
      if (currentSet.has(strId)) {
        currentSet.delete(strId); // remove
      } else {
        currentSet.add(strId);    // add
      }
    });

    wishlist[itemType] = Array.from(currentSet);
    await wishlist.save();

    return res.status(200).json({
      success: true,
      message: 'Wishlist updated successfully',
      data: wishlist,
    });

  } catch (error) {
    console.error('Wishlist toggle error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};


const fullUpdateorCreatewishlist = async (req, res) => {
  try {
    const { userId, itemId, itemType } = req.body;

    // Basic validation
    if (!userId || !itemType) {
      return res.status(400).json({
        success: false,
        message: 'userId, itemType and itemId array are required',
      });
    }

    const allowedTypes = [
      'productId',
      'pujaId',
      'samuhikPujaId',
      'prasadId',
      'chadhawaId',
      'sahityaId',
    ];

    if (!allowedTypes.includes(itemType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid itemType',
      });
    }

    // Find wishlist
    let wishlist = await Wishlist.findOne({ userId });

    // If not exists → create
    if (!wishlist) {
      wishlist = new Wishlist({
        userId,
        [itemType]: [...new Set(itemId)], // remove duplicates just in case
      });

      await wishlist.save();

      return res.status(201).json({
        success: true,
        message: 'Wishlist created successfully',
        data: wishlist,
      });
    }

    // Ensure array exists
    if (!Array.isArray(wishlist[itemType])) {
      wishlist[itemType] = [];
    }

    // Filter only new items (no duplicates)
    const existingIds = wishlist[itemType].map(String);
    const newItems = itemId.filter(
      (id) => !existingIds.includes(String(id))
    );

    // If nothing new to add
    if (newItems.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'Items already exist in wishlist',
        data: wishlist,
      });
    }

    // Add only new items
    wishlist[itemType].push(...newItems);
    await wishlist.save();

    return res.status(200).json({
      success: true,
      message: 'Wishlist updated successfully',
      data: wishlist,
    });

  } catch (error) {
    console.error('Wishlist update error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

/**
 * REMOVE item from wishlist
 */
const removeFromWishlist = async (req, res) => {
  try {
    const { userId, itemId, itemType } = req.body;

    if (!userId || !itemId || !itemType) {
      return res.status(400).json({
        success: false,
        message: 'userId, itemId and itemType are required',
      });
    }

    const wishlist = await Wishlist.findOne({ userId });

    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: 'Wishlist not found',
      });
    }

    wishlist[itemType] = wishlist[itemType].filter(
      id => id !== itemId
    );

    await wishlist.save();

    return res.status(200).json({
      success: true,
      message: 'Item removed from wishlist',
      data: wishlist,
    });
  } catch (error) {
    console.error('Remove wishlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

/**
 * GET wishlist by user
 */
const getWishlistByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const wishlist = await Wishlist.findOne({ userId })
      .populate('productId')
      .populate('pujaId')
      .populate('samuhikPujaId')
      .populate('prasadId')
      .populate('chadhawaId')
      .populate('sahityaId');

    return res.status(200).json({
      success: true,
      data: wishlist || {},
    });
  } catch (error) {
    console.error('Get wishlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};


const getWishlistByIds = async (req, res) => {
  try {
    const {
      productIds = [],
      pujaIds = [],
      samuhikPujaIds = [],
      prasadIds = [],
      chadhawaIds = [],
      sahityaIds = [],
    } = req.body;

    const [
      productwishlist,
      pujawishlist,
      samuhikwishlist,
      prasadwishlist,
      chadhawawishlist,
      sahityawishlist
    ] = await Promise.all([
      productIds.length ? Product.find({ _id: { $in: productIds } }) : [],
      pujaIds.length ? Puja.find({ _id: { $in: pujaIds } }) : [],
      samuhikPujaIds.length ? SamuhikPooja.find({ _id: { $in: samuhikPujaIds } }) : [],
      prasadIds.length ? Prasad.find({ _id: { $in: prasadIds } }) : [],
      chadhawaIds.length ? Chadhawa.find({ _id: { $in: chadhawaIds } }) : [],
      sahityaIds.length ? Sahitya.find({ _id: { $in: sahityaIds } }) : [],
    ]);

    return res.status(200).json({
      success: true,
      data: {
        productwishlist,
        pujawishlist,
        samuhikwishlist,
        prasadwishlist,
        chadhawawishlist,
        sahityawishlist,
      },
    });

  } catch (error) {
    console.error('Get wishlist error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};



module.exports = {
  addToWishlist,
  removeFromWishlist,
  getWishlistByUser,
  fullUpdateorCreatewishlist,
  getWishlistByIds
};
