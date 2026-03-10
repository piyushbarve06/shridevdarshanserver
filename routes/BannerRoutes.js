const express = require("express");
const router = express.Router();
const { uploadConfigs } = require("../middleware/uploadMiddleware");

const {
  getAllBanners,
  getBannersByPosition,
  getBannerById,
  createBanner,
  updateBanner,
  deleteBanner,
  createBannerWithUpload,
  updateBannerWithUpload
} = require("../controller/BannerController");

// GET /api/banners - Get all banners
router.get("/", getAllBanners);

// GET /api/banners/position/:position - Get banners by position
router.get("/position/:position", getBannersByPosition);

// GET /api/banners/:id - Get banner by ID
router.get("/:id", getBannerById);

// POST /api/banners - Create new banner (with base64 or URL)
router.post("/", createBanner);

// POST /api/banners/upload - Create new banner with file upload
router.post("/upload", uploadConfigs.bannerImage, createBannerWithUpload);

// PUT /api/banners/:id - Update banner (with base64 or URL)
router.put("/:id", updateBanner);

// PUT /api/banners/upload/:id - Update banner with file upload
router.put("/upload/:id", uploadConfigs.bannerImage, updateBannerWithUpload);

// DELETE /api/banners/:id - Delete banner
router.delete("/:id", deleteBanner);

module.exports = router;