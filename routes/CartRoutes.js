const express = require("express");
const router = express.Router();
const auth = require("../config/auth");

const {
  getCart,
  getCarts,
  addToCart,
  updateCartItem,
  updateFullCartItem,
  removeFromCart,
  clearCart
} = require("../controller/CartController");

// GET /api/cart?userId=xxx - Get user's cart
router.get("/", getCart);

router.post("/cartadd",  getCarts);

// POST /api/cart/add - Add item to cart
router.post("/add", addToCart);

// PUT /api/cart/update - Update cart item quantity
router.put("/update", updateCartItem);
router.put("/fullupdate", updateFullCartItem);

// DELETE /api/cart/remove - Remove item from cart
router.delete("/remove", removeFromCart);

// DELETE /api/cart/clear - Clear entire cart
router.delete("/clear/:userId", clearCart);

module.exports = router;