const ShopProduct = require("../models/shopProductModel");
const ShopCategory = require("../models/shopCategoryModel");
const ShopBooking = require("../models/shopBookingModel");

// ============== SHOP PRODUCT OPERATIONS ==============

// Get all products
const getAllProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const search = req.query.search || "";
    const categories = req.query.categories
      ? req.query.categories.split(",")
      : [];

    const minPrice = req.query.minPrice ? parseInt(req.query.minPrice) : null;
    const maxPrice = req.query.maxPrice ? parseInt(req.query.maxPrice) : null;

    const sort = req.query.sort || "popularity";

    const query = { isActive: true };

    // 🔍 SEARCH
    if (search) {
      const searchRegex = new RegExp(search, "i");
      query.$or = [
        { name: searchRegex },
        { namehindi: searchRegex },
        { description: searchRegex },
        { descriptionhindi: searchRegex }
      ];
    }

    // 🏷 CATEGORY FILTER (Multiple)
    if (categories.length > 0) {
      query.categoryId = { $in: categories };
    }

    // 💰 PRICE FILTER
    if (minPrice !== null && maxPrice !== null) {
      query.price = { $gte: minPrice, $lte: maxPrice };
    }

    // 🔄 SORTING
    let sortOptions = {};
    switch (sort) {
      case "priceLow":
        sortOptions = { price: 1 };
        break;

      case "priceHigh":
        sortOptions = { price: -1 };
        break;

      case "rating":
        sortOptions = { rating: -1 };
        break;

      case "newest":
        sortOptions = { createdAt: -1 };
        break;

      case "popularity":
      default:
        sortOptions = { reviews: -1 };
    }

    const total = await ShopProduct.countDocuments(query);

    const products = await ShopProduct.find(query)
      .populate("categoryId", "name namehindi")
      .sort(sortOptions)
      .skip((page - 1) * limit)
      .limit(limit);

    return res.status(200).json({
      status: "success",
      data: products,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });

  } catch (error) {
    console.error("Error in getAllProducts:", error);
    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

// Get product by ID
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await ShopProduct.findById(id).populate('categoryId', 'name namehindi');
    
    if (!product) {
      return res.status(404).json({
        status: 'error',
        message: 'Product not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Product retrieved successfully',
      data: product
    });
  } catch (error) {
    console.error('Error in getProductById:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Create new product
const createProduct = async (req, res) => {
  try {
    const productData = req.body;
    
    // Set default descriptions if not provided
    if (!productData.descriptionsEnglish) {
      productData.descriptionsEnglish = productData.description ? 
        [{ id: '1', content: productData.description }] : [{ id: '1', content: '' }];
    }
    if (!productData.descriptionsHindi) {
      productData.descriptionsHindi = productData.descriptionhindi ? 
        [{ id: '1', content: productData.descriptionhindi }] : [{ id: '1', content: '' }];
    }

    const product = new ShopProduct(productData);
    const savedProduct = await product.save();

    return res.status(201).json({
      status: 'success',
      message: 'Product created successfully',
      data: savedProduct
    });
  } catch (error) {
    console.error('Error in createProduct:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        status: 'error',
        message: 'Product with this UID already exists'
      });
    }
    
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Update product
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    console.log('🔄 UPDATE Request received for ID:', id);
    console.log('📦 Update Data:', JSON.stringify(updateData, null, 2));
    
    // Update descriptions if main description fields are provided
    if (updateData.description && !updateData.descriptionsEnglish) {
      updateData.descriptionsEnglish = [{ id: '1', content: updateData.description }];
    }
    if (updateData.descriptionhindi && !updateData.descriptionsHindi) {
      updateData.descriptionsHindi = [{ id: '1', content: updateData.descriptionhindi }];
    }

    // Clean up data - remove conflicting fields
    delete updateData.description;
    delete updateData.descriptionhindi;
    
    console.log('🧹 Cleaned Update Data:', JSON.stringify(updateData, null, 2));

    const product = await ShopProduct.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('categoryId', 'name namehindi');

    if (!product) {
      console.log('❌ Product not found with ID:', id);
      return res.status(404).json({
        status: 'error',
        message: 'Product not found'
      });
    }

    console.log('✅ Product updated successfully:', product._id);
    
    // Return a lightweight response without large base64 images
    const lightweightResponse = {
      _id: product._id,
      name: product.name,
      namehindi: product.namehindi,
      category: product.category,
      categoryId: product.categoryId,
      price: product.price,
      discountedPrice: product.discountedPrice,
      stock: product.stock,
      isActive: product.isActive,
      isFeatured: product.isFeatured,
      isDigital: product.isDigital,
      updatedAt: product.updatedAt,
      // Include image count instead of actual images
      imageCount: product.images ? product.images.length : 0,
      videoCount: product.videos ? product.videos.length : 0
    };
    
    return res.status(200).json({
      status: 'success',
      message: 'Product updated successfully',
      data: lightweightResponse
    });
  } catch (error) {
    console.error('💥 ERROR in updateProduct:');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    if (error.name === 'ValidationError') {
      console.error('Validation errors:', error.errors);
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        details: error.errors
      });
    }
    if (error.name === 'CastError') {
      console.error('Cast error - Invalid ID format:', error);
      return res.status(400).json({
        status: 'error',
        message: 'Invalid ID format'
      });
    }
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error: ' + error.message
    });
  }
};

// Delete product (soft delete)
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    
    const product = await ShopProduct.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({
        status: 'error',
        message: 'Product not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Product deleted successfully',
      data: product
    });
  } catch (error) {
    console.error('Error in deleteProduct:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get products by category
const getProductsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const products = await ShopProduct.find({ 
      categoryId: categoryId,
      isActive: true 
    }).populate('categoryId', 'name namehindi')
      .sort({ sortOrder: 1, createdAt: -1 });

    return res.status(200).json({
      status: 'success',
      message: 'Products retrieved successfully',
      data: products
    });
  } catch (error) {
    console.error('Error in getProductsByCategory:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// ============== SHOP CATEGORY OPERATIONS ==============

// Get all categories
const getAllCategories = async (req, res) => {
  try {
    const categories = await ShopCategory.find({ isActive: true })
      .sort({ sortOrder: 1, createdAt: -1 });
    
    return res.status(200).json({
      status: 'success',
      message: 'Categories retrieved successfully',
      data: categories
    });
  } catch (error) {
    console.error('Error in getAllCategories:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get category by ID
const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await ShopCategory.findById(id);
    
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Category not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Category retrieved successfully',
      data: category
    });
  } catch (error) {
    console.error('Error in getCategoryById:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Create new category
const createCategory = async (req, res) => {
  try {
    const category = new ShopCategory(req.body);
    const savedCategory = await category.save();

    return res.status(201).json({
      status: 'success',
      message: 'Category created successfully',
      data: savedCategory
    });
  } catch (error) {
    console.error('Error in createCategory:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        status: 'error',
        message: 'Category with this UID already exists'
      });
    }
    
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Update category
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await ShopCategory.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Category not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Category updated successfully',
      data: category
    });
  } catch (error) {
    console.error('Error in updateCategory:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Delete category (soft delete)
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    
    const category = await ShopCategory.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Category not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Category deleted successfully',
      data: category
    });
  } catch (error) {
    console.error('Error in deleteCategory:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// ============== SHOP BOOKING OPERATIONS ==============

// Create new booking
const createBooking = async (req, res) => {
  try {
    const bookingData = req.body;
    
    const booking = new ShopBooking(bookingData);
    const savedBooking = await booking.save();
    
    return res.status(201).json({
      status: 'success',
      message: 'Booking created successfully',
      data: savedBooking
    });
  } catch (error) {
    console.error('❌ Error in createBooking:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        status: 'error',
        message: 'Booking with this UID already exists'
      });
    }
    
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error: ' + error.message
    });
  }
};

// Get all bookings
const getAllBookings = async (req, res) => {
  try {
    const bookings = await ShopBooking.find()
      .sort({ createdAt: -1 });
    
    return res.status(200).json({
      status: 'success',
      message: 'Bookings retrieved successfully',
      data: bookings
    });
  } catch (error) {
    console.error('Error in getAllBookings:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get bookings by user UID
const getBookingsByUser = async (req, res) => {
  try {
    const { userUid } = req.params;
    const bookings = await ShopBooking.find({ userUid })
      .sort({ createdAt: -1 });
    
    return res.status(200).json({
      status: 'success',
      message: 'User bookings retrieved successfully',
      data: bookings
    });
  } catch (error) {
    console.error('Error in getBookingsByUser:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get booking by ID
const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await ShopBooking.findById(id);
    
    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Booking not found'
      });
    }
    
    return res.status(200).json({
      status: 'success',
      message: 'Booking retrieved successfully',
      data: booking
    });
  } catch (error) {
    console.error('Error in getBookingById:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Update booking status
const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus, trackingNumber } = req.body;
    
    const updateData = { orderStatus };
    if (trackingNumber) {
      updateData.trackingNumber = trackingNumber;
    }
    
    const booking = await ShopBooking.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );
    
    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Booking not found'
      });
    }
    
    return res.status(200).json({
      status: 'success',
      message: 'Booking status updated successfully',
      data: booking
    });
  } catch (error) {
    console.error('Error in updateBookingStatus:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

module.exports = {
  // Product operations
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductsByCategory,
  // Category operations
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  // Booking operations
  createBooking,
  getAllBookings,
  getBookingsByUser,
  getBookingById,
  updateBookingStatus
};