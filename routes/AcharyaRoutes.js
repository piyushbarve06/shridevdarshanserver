const express = require("express");
const router = express.Router();

const {
  getAllAcharyas,
  getAcharyaById,
  createAcharya,
  updateAcharya,
  deleteAcharya,
  toggleAcharyaStatus
} = require("../controller/AcharyaController");

// GET /api/acharyas - Get all acharyas
router.get("/", getAllAcharyas);

// GET /api/acharyas/:id - Get acharya by ID
router.get("/:id", getAcharyaById);

// POST /api/acharyas - Create new acharya
router.post("/", createAcharya);

// PUT /api/acharyas/:id - Update acharya
router.put("/:id", updateAcharya);

// PATCH /api/acharyas/:id/status - Toggle acharya status
router.patch("/:id/status", toggleAcharyaStatus);

// DELETE /api/acharyas/:id - Delete acharya
router.delete("/:id", deleteAcharya);

module.exports = router;