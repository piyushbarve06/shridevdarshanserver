const express = require("express");
const router = express.Router();

const {
  getFestivalsByDate,
  getFestivalsByDateRange,
  createFestival,
  updateFestival,
  deleteFestival
} = require("../controller/FestivalController");

router.get("/date", getFestivalsByDate);

router.get("/range", getFestivalsByDateRange);

router.post("/", createFestival);

router.put("/:id", updateFestival);

router.delete("/:id", deleteFestival);

module.exports = router;
