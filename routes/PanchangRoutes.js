const express = require("express");
const router = express.Router();

const {
  getPanchangs,
  getDivinePanchangs
} = require("../controller/PanchangController");

// GET /api/panchang - Get panchang data for a specific date
// Query params: ?date=YYYY-MM-DD (optional, defaults to today)
router.post("/", getPanchangs);
router.get("/divine", getDivinePanchangs);

module.exports = router;