const express = require("express");
const router = express.Router();

const {
  createKundali,
  getKundalisByUser,
  getKundaliById,
  updateKundali,
  deleteKundali,
  getKundaliSummary,
} = require("../controller/KundaliController");

// Create new Kundali
// POST /api/kundali/create
// Body: { name, gender, dateOfBirth, timeOfBirth, placeOfBirth, latitude?, longitude?, userId? }
router.post("/create", createKundali);

// Get all Kundalis for a user
// GET /api/kundali/user/:userId
router.get("/user/:userId", getKundalisByUser);

// Get Kundali summary (lightweight list)
// GET /api/kundali/summary/:userId
router.get("/summary/:userId", getKundaliSummary);

// Get specific Kundali
// GET /api/kundali/:kundaliId
router.get("/:kundaliId", getKundaliById);

// Update Kundali
// PUT /api/kundali/:kundaliId
// Body: { notes?, consultantNotes?, name? }
router.put("/:kundaliId", updateKundali);

// Delete Kundali (soft delete)
// DELETE /api/kundali/:kundaliId
router.delete("/:kundaliId", deleteKundali);

module.exports = router;