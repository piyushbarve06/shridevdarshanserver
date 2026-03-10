const express = require("express");
const router = express.Router();

const {
  // Puja operations
  getAllPujas,
  getPujaById,
  createPuja,
  updatePuja,
  deletePuja,
  // Category operations
  getAllPujaCategories,
  getPujaCategoryById,
  createPujaCategory,
  updatePujaCategory,
  deletePujaCategory,
  // Tag operations
  getAllPujaTags,
  getPujaTagById,
  createPujaTag,
  updatePujaTag,
  deletePujaTag
} = require("../controller/PujaController");

// PUJA ROUTES
// GET /api/pujas - Get all pujas
router.get("/", getAllPujas);

// GET /api/pujas/:id - Get puja by ID
router.get("/:id", getPujaById);

// POST /api/pujas - Create new puja
router.post("/", createPuja);

// PUT /api/pujas/:id - Update puja
router.put("/:id", updatePuja);

// DELETE /api/pujas/:id - Delete puja
router.delete("/:id", deletePuja);

// PUJA CATEGORY ROUTES
// GET /api/pujas/categories - Get all puja categories
router.get("/categories/all", getAllPujaCategories);

// GET /api/pujas/categories/:id - Get puja category by ID
router.get("/categories/:id", getPujaCategoryById);

// POST /api/pujas/categories - Create new puja category
router.post("/categories", createPujaCategory);

// PUT /api/pujas/categories/:id - Update puja category
router.put("/categories/:id", updatePujaCategory);

// DELETE /api/pujas/categories/:id - Delete puja category
router.delete("/categories/:id", deletePujaCategory);

// PUJA TAG ROUTES
// GET /api/pujas/tags - Get all puja tags
router.get("/tags/all", getAllPujaTags);

// GET /api/pujas/tags/:id - Get puja tag by ID
router.get("/tags/:id", getPujaTagById);

// POST /api/pujas/tags - Create new puja tag
router.post("/tags", createPujaTag);

// PUT /api/pujas/tags/:id - Update puja tag
router.put("/tags/:id", updatePujaTag);

// DELETE /api/pujas/tags/:id - Delete puja tag
router.delete("/tags/:id", deletePujaTag);

module.exports = router;