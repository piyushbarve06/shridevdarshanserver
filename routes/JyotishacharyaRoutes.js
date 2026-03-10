const express = require("express");
const router = express.Router();

const {
  getAllJyotishacharyas,
  getJyotishacharyaById,
  createJyotishacharya,
  updateJyotishacharya,
  deleteJyotishacharya,
  toggleJyotishacharyaStatus,
  bookAppointment
} = require("../controller/JyotishacharyaController");

// GET /api/jyotishacharyas - Get all jyotishacharyas
router.get("/", getAllJyotishacharyas);

// POST /api/jyotishacharyas/book - Book appointment
router.post("/book", bookAppointment);

// GET /api/jyotishacharyas/:id - Get jyotishacharya by ID
router.get("/:id", getJyotishacharyaById);

// POST /api/jyotishacharyas - Create new jyotishacharya
router.post("/", createJyotishacharya);

// PUT /api/jyotishacharyas/:id - Update jyotishacharya
router.put("/:id", updateJyotishacharya);

// PATCH /api/jyotishacharyas/:id/status - Toggle jyotishacharya status
router.patch("/:id/status", toggleJyotishacharyaStatus);

// DELETE /api/jyotishacharyas/:id - Delete jyotishacharya
router.delete("/:id", deleteJyotishacharya);

module.exports = router;
