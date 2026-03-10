const express = require("express");
const router = express.Router();

const {
  getAllRashis,
  getRashifalByDateAndRashi,
  getRashifalForAllRashis,
  createRashifal,
  updateRashifal,
  deleteRashifal
} = require("../controller/RashifalController");

router.get("/rashis", getAllRashis);

router.post("/date/all", getRashifalByDateAndRashi);

router.get("/all", getRashifalForAllRashis);

router.post("/", createRashifal);

router.put("/:id", updateRashifal);

router.delete("/:id", deleteRashifal);

module.exports = router;
