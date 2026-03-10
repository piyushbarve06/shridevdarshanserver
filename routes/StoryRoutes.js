const express = require("express");
const router = express.Router();

const {
  getAllStories,
  getStoryById,
  createStory,
  updateStory,
  deleteStory
} = require("../controller/StoryController");

// GET /api/stories - Get all stories
router.get("/", getAllStories);

// GET /api/stories/:id - Get story by ID
router.get("/:id", getStoryById);

// POST /api/stories - Create new story
router.post("/", createStory);

// PUT /api/stories/:id - Update story
router.put("/:id", updateStory);

// DELETE /api/stories/:id - Delete story
router.delete("/:id", deleteStory);

module.exports = router;