const express = require("express");
const router = express.Router();
const { uploadConfigs } = require("../middleware/uploadMiddleware");

const {
  getAllStatusCategories,
  getStatusCategoryById,
  createStatusCategory,
  updateStatusCategory,
  deleteStatusCategory,
  toggleStatusCategoryActive,
  getAllStatusImages,
  getStatusImageById,
  createStatusImage,
  updateStatusImage,
  deleteStatusImage,
  toggleStatusImageActive,
  getAllStatusLanguages,
  getStatusLanguageById,
  createStatusLanguage,
  updateStatusLanguage,
  deleteStatusLanguage,
  toggleStatusLanguageActive,
  getAllStatusTitles,
  getStatusTitleById,
  createStatusTitle,
  updateStatusTitle,
  deleteStatusTitle,
  toggleStatusTitleActive,
  getAllStatusTags,
  getStatusTagById,
  createStatusTag,
  updateStatusTag,
  deleteStatusTag,
  toggleStatusTagActive
} = require("../controller/StatusController");

// ========== STATUS CATEGORY ROUTES ==========

// GET /api/status/categories - Get all status categories
router.get("/categories", getAllStatusCategories);

// GET /api/status/categories/:id - Get status category by ID
router.get("/categories/:id", getStatusCategoryById);

// POST /api/status/categories - Create new status category
router.post("/categories", createStatusCategory);

// PUT /api/status/categories/:id - Update status category
router.put("/categories/:id", updateStatusCategory);

// DELETE /api/status/categories/:id - Delete status category
router.delete("/categories/:id", deleteStatusCategory);

// PATCH /api/status/categories/:id/toggle - Toggle category active status
router.patch("/categories/:id/toggle", toggleStatusCategoryActive);

// ========== STATUS IMAGE ROUTES ==========

// GET /api/status/images - Get all status images
router.get("/images", getAllStatusImages);

// GET /api/status/images/:id - Get status image by ID
router.get("/images/:id", getStatusImageById);

// POST /api/status/images - Create new status image (with file upload)
router.post("/images", uploadConfigs.statusImage, createStatusImage);

// PUT /api/status/images/:id - Update status image (with file upload)
router.put("/images/:id", uploadConfigs.statusImage, updateStatusImage);

// DELETE /api/status/images/:id - Delete status image
router.delete("/images/:id", deleteStatusImage);

// PATCH /api/status/images/:id/toggle - Toggle image active status
router.patch("/images/:id/toggle", toggleStatusImageActive);

// ========== STATUS LANGUAGE ROUTES ==========

// GET /api/status/languages - Get all status languages
router.get("/languages", getAllStatusLanguages);

// GET /api/status/languages/:id - Get status language by ID
router.get("/languages/:id", getStatusLanguageById);

// POST /api/status/languages - Create new status language
router.post("/languages", createStatusLanguage);

// PUT /api/status/languages/:id - Update status language
router.put("/languages/:id", updateStatusLanguage);

// DELETE /api/status/languages/:id - Delete status language
router.delete("/languages/:id", deleteStatusLanguage);

// PATCH /api/status/languages/:id/toggle - Toggle language active status
router.patch("/languages/:id/toggle", toggleStatusLanguageActive);

// ========== STATUS TITLE ROUTES ==========

// GET /api/status/titles - Get all status titles
router.get("/titles", getAllStatusTitles);

// GET /api/status/titles/:id - Get status title by ID
router.get("/titles/:id", getStatusTitleById);

// POST /api/status/titles - Create new status title
router.post("/titles", createStatusTitle);

// PUT /api/status/titles/:id - Update status title
router.put("/titles/:id", updateStatusTitle);

// DELETE /api/status/titles/:id - Delete status title
router.delete("/titles/:id", deleteStatusTitle);

// PATCH /api/status/titles/:id/toggle - Toggle title active status
router.patch("/titles/:id/toggle", toggleStatusTitleActive);

// ========== STATUS TAG ROUTES ==========

// GET /api/status/tags - Get all status tags
router.get("/tags", getAllStatusTags);

// GET /api/status/tags/:id - Get status tag by ID
router.get("/tags/:id", getStatusTagById);

// POST /api/status/tags - Create new status tag
router.post("/tags", createStatusTag);

// PUT /api/status/tags/:id - Update status tag
router.put("/tags/:id", updateStatusTag);

// DELETE /api/status/tags/:id - Delete status tag
router.delete("/tags/:id", deleteStatusTag);

// PATCH /api/status/tags/:id/toggle - Toggle tag active status
router.patch("/tags/:id/toggle", toggleStatusTagActive);

module.exports = router;