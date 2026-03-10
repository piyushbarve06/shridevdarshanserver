const express = require("express");
const router = express.Router();

const {
  createkundlimilan,
  getKundalimilanByUser,
  getKundalimilanById,
  updateKundalimilan,
  deleteKundalimilan,
  getKundalimilanSummary,
} = require("../controller/KundaliMilanController");

// Create new Kundali
// POST /api/kundali/create
// Body: { name, gender, dateOfBirth, timeOfBirth, placeOfBirth, latitude?, longitude?, userId? }
router.post("/create", createkundlimilan);

// Get all Kundalis for a user
// GET /api/kundali/user/:userId
router.get("/user/:userId", getKundalimilanByUser);

// Get Kundali summary (lightweight list)
// GET /api/kundali/summary/:userId
router.get("/summary/:userId", getKundalimilanSummary);

// Get specific Kundali
// GET /api/kundali/:kundaliId
router.get("/:kundaliId", getKundalimilanById);

// Update Kundali
// PUT /api/kundali/:kundaliId
// Body: { notes?, consultantNotes?, name? }
router.put("/:kundaliId", updateKundalimilan);

// Delete Kundali (soft delete)
// DELETE /api/kundali/:kundaliId
router.delete("/:kundaliId", deleteKundalimilan);

module.exports = router;