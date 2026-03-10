const express = require("express");
const router = express.Router();

const {
  getCalendar,
} = require("../controller/calendarController");

// GET /api/categories - Get all categories
router.get("/:year", getCalendar);

module.exports = router;