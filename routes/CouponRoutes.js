const express = require("express");
const router = express.Router();

const {
  getAllCoupons,
  getCouponById,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  applyCoupon
} = require("../controller/CouponController");

// GET /api/coupons - Get all coupons
router.get("/", getAllCoupons);

// GET /api/coupons/:id - Get coupon by ID
router.get("/:id", getCouponById);

// POST /api/coupons - Create new coupon
router.post("/", createCoupon);

router.post("/apply", applyCoupon);

// PUT /api/coupons/:id - Update coupon
router.put("/:id", updateCoupon);

// DELETE /api/coupons/:id - Delete coupon
router.delete("/:id", deleteCoupon);

module.exports = router;
