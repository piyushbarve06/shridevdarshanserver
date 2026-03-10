const express = require("express");
const router = express.Router();

const {
  getLanguage,
} = require("../controller/languageController");

// GET /api/categories - Get all categories
router.get("/", getLanguage);

module.exports = router;