const express = require("express");
const router = express.Router();

const {
  getAllQuickAccess,
  getQuickAccessById,
  createQuickAccess,
  updateQuickAccess,
  deleteQuickAccess
} = require("../controller/QuickAccessController");

// GET /api/quickaccess - Get all quick access items
router.get("/", getAllQuickAccess);

// GET /api/quickaccess/:id - Get quick access item by ID
router.get("/:id", getQuickAccessById);

// POST /api/quickaccess - Create new quick access item
router.post("/", createQuickAccess);

// PUT /api/quickaccess/:id - Update quick access item
router.put("/:id", updateQuickAccess);

// DELETE /api/quickaccess/:id - Delete quick access item
router.delete("/:id", deleteQuickAccess);

module.exports = router;