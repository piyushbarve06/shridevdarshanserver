const express = require("express");
const router = express.Router();

const {
  getAllMandirs,
  getMandirById,
  createMandir,
  updateMandir,
  deleteMandir
} = require("../controller/MandirController");

// GET /api/mandirs - Get all mandirs
router.get("/", getAllMandirs);

// GET /api/mandirs/:id - Get mandir by ID
router.get("/:id", getMandirById);

// POST /api/mandirs - Create new mandir
router.post("/", createMandir);

// PUT /api/mandirs/:id - Update mandir
router.put("/:id", updateMandir);

// DELETE /api/mandirs/:id - Delete mandir
router.delete("/:id", deleteMandir);

module.exports = router;