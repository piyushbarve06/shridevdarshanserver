const express = require("express");
const router = express.Router();

const {
  getAllAddressByUserId,
  getAddressById,
  createAddress,
  updateAddress,
  deleteAddress,
  toggleAddressStatus
} = require("../controller/AddressController");

// GET /api/acharyas - Get all acharyas
router.get("/:userid", getAllAddressByUserId);

// GET /api/acharyas/:id - Get acharya by ID
router.get("/:id", getAddressById);

// POST /api/acharyas - Create new acharya
router.post("/create", createAddress);

// PUT /api/acharyas/:id - Update acharya
router.put("/update/:userid", updateAddress);

// PATCH /api/acharyas/:id/status - Toggle acharya status
router.patch("/:id/status", toggleAddressStatus);

// DELETE /api/acharyas/:id - Delete acharya
router.delete("/delete/:id", deleteAddress);

module.exports = router;