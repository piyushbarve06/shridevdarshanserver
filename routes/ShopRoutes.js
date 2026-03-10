const express = require("express");
const router = express.Router();

const {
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
} = require("../controller/ShopController");

// ============== PRODUCT ROUTES ==============
// GET /api/shop/products - Get all products
router.get("/products", getAllProducts);

// GET /api/shop/products/:id - Get product by ID
router.get("/products/:id", getProductById);

// POST /api/shop/products - Create new product
router.post("/products", createProduct);

// PUT /api/shop/products/:id - Update product
router.put("/products/:id", updateProduct);

// DELETE /api/shop/products/:id - Delete product
router.delete("/products/:id", deleteProduct);

// GET /api/shop/products/category/:categoryId - Get products by category
router.get("/products/category/:categoryId", getProductsByCategory);

// ============== CATEGORY ROUTES ==============
// GET /api/shop/categories - Get all categories
router.get("/categories", getAllCategories);

// GET /api/shop/categories/:id - Get category by ID
router.get("/categories/:id", getCategoryById);

// POST /api/shop/categories - Create new category
router.post("/categories", createCategory);

// PUT /api/shop/categories/:id - Update category
router.put("/categories/:id", updateCategory);

// DELETE /api/shop/categories/:id - Delete category
router.delete("/categories/:id", deleteCategory);

// ============== BOOKING ROUTES ==============
// POST /api/shop/bookings - Create new booking
router.post("/bookings", createBooking);

// GET /api/shop/bookings - Get all bookings
router.get("/bookings", getAllBookings);

// GET /api/shop/bookings/user/:userUid - Get bookings by user
router.get("/bookings/user/:userUid", getBookingsByUser);

// GET /api/shop/bookings/:id - Get booking by ID
router.get("/bookings/:id", getBookingById);

// PUT /api/shop/bookings/:id/status - Update booking status
router.put("/bookings/:id/status", updateBookingStatus);

module.exports = router;