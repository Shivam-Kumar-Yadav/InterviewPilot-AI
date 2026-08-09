const express = require("express");

const router = express.Router();

const controller =
require("../controllers/interviewController");

router.post("/", controller.interview);

module.exports = router;