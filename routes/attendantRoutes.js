const express = require("express");
const router = express.Router();
const {
  createAttendant,
  getAllAttendants,
  loginAttendant,
  getMe,
} = require("../controllers/attendantController");
const { attendantValidation } = require("../middleware/validators");
const { protect } = require("../middleware/auth");

router.route("/").get(getAllAttendants).post(attendantValidation, createAttendant);
router.post("/login", loginAttendant);
router.get("/me", protect, getMe);

module.exports = router;
