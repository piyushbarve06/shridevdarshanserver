const Coupon = require("../models/couponModel");
const User = require("../models/userModel");

// Get all coupons
const getAllCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find({ isActive: true }).sort({ createdAt: -1 });
    return res.status(200).json({
      status: 'success',
      message: 'Coupons retrieved successfully',
      data: coupons
    });
  } catch (error) {
    console.error('Error in getAllCoupons:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get coupon by ID
const getCouponById = async (req, res) => {
  try {
    const { id } = req.params;
    const coupon = await Coupon.findById(id);
    
    if (!coupon) {
      return res.status(404).json({
        status: 'error',
        message: 'Coupon not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Coupon retrieved successfully',
      data: coupon
    });
  } catch (error) {
    console.error('Error in getCouponById:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Create new coupon
const createCoupon = async (req, res) => {
  try {
    const { name, nameHindi, code, discountType, discount, minAmount, couponFor } = req.body;

    if (!name || !code || !discountType || discount === undefined || minAmount === undefined || !couponFor) {
      return res.status(400).json({
        status: 'error',
        message: 'All required fields must be provided'
      });
    }

    // Check if coupon with same code already exists
    const existingCoupon = await Coupon.findOne({ code: code.trim().toUpperCase(), isActive: true });
    if (existingCoupon) {
      return res.status(400).json({
        status: 'error',
        message: 'Coupon with this code already exists'
      });
    }

    const newCoupon = new Coupon({
      name: name.trim(),
      nameHindi: nameHindi?.trim() || '',
      code: code.trim().toUpperCase(),
      discountType,
      discount: Number(discount),
      minAmount: Number(minAmount),
      couponFor,
      isActive: true
    });

    await newCoupon.save();

    return res.status(201).json({
      status: 'success',
      message: 'Coupon created successfully',
      data: newCoupon
    });
  } catch (error) {
    console.error('Error in createCoupon:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Update coupon
const updateCoupon = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, nameHindi, code, discountType, discount, minAmount, isActive, couponFor } = req.body;

    const coupon = await Coupon.findById(id);
    if (!coupon) {
      return res.status(404).json({
        status: 'error',
        message: 'Coupon not found'
      });
    }

    // Check if another coupon with same code exists
    if (code && code.trim().toUpperCase() !== coupon.code) {
      const existingCoupon = await Coupon.findOne({ 
        code: code.trim().toUpperCase(),
        isActive: true,
        _id: { $ne: id }
      });
      if (existingCoupon) {
        return res.status(400).json({
          status: 'error',
          message: 'Coupon with this code already exists'
        });
      }
    }

    const updatedCoupon = await Coupon.findByIdAndUpdate(
      id,
      {
        name: name?.trim() || coupon.name,
        nameHindi: nameHindi !== undefined ? (nameHindi?.trim() || '') : coupon.nameHindi,
        code: code?.trim().toUpperCase() || coupon.code,
        discountType: discountType || coupon.discountType,
        discount: discount !== undefined ? Number(discount) : coupon.discount,
        minAmount: minAmount !== undefined ? Number(minAmount) : coupon.minAmount,
        couponFor: couponFor || coupon.couponFor,
        isActive: isActive !== undefined ? isActive : coupon.isActive
      },
      { new: true }
    );

    return res.status(200).json({
      status: 'success',
      message: 'Coupon updated successfully',
      data: updatedCoupon
    });
  } catch (error) {
    console.error('Error in updateCoupon:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Delete coupon (soft delete)
const deleteCoupon = async (req, res) => {
  try {
    const { id } = req.params;

    const coupon = await Coupon.findById(id);
    if (!coupon) {
      return res.status(404).json({
        status: 'error',
        message: 'Coupon not found'
      });
    }

    // Soft delete by setting isActive to false
    await Coupon.findByIdAndUpdate(id, { isActive: false });

    return res.status(200).json({
      status: 'success',
      message: 'Coupon deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteCoupon:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

const applyCoupon = async (req, res) => {
  try {
    const { userId, couponId } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Find coupon entry
    let couponEntry = user.couponId.find(
      c => c.coupon === couponId
    );

    if (couponEntry) {
      if (couponEntry.usedCount >= 3) {
        return res.status(200).json({
          success: false,
          message: "Coupon usage limit reached (3 times only)",
        });
      }

      couponEntry.usedCount += 1;
    } else {
      // First time use
      user.couponId.push({
        coupon: couponId,
        usedCount: 1,
      });
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Coupon applied successfully",
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  getAllCoupons,
  getCouponById,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  applyCoupon
};
