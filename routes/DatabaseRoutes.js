const express = require("express");
const router = express.Router();
const databaseController = require("../controller/databaseController");
const auth = require("../config/auth");

router.get("/export", auth.isAuth, databaseController.exportDatabase);
router.post("/import", auth.isAuth, databaseController.importDatabase);

module.exports = router;
