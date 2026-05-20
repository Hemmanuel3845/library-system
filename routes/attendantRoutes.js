const express = require("express");
const router = express.Router();
const {
  createAttendant,
  getAllAttendants,
  loginAttendant,
  getMe,
  getAttendantById,
  updateAttendant,
  deleteAttendant,
} = require("../controllers/attendantController");
const { attendantValidation } = require("../middleware/validators");
const { protect, adminOnly } = require("../middleware/auth");

router
  .route("/")
  .get(protect, adminOnly, getAllAttendants)
  .post(attendantValidation, createAttendant);

router.post("/login", loginAttendant);
router.get("/me", protect, getMe);

router
  .route("/:id")
  .get(protect, getAttendantById)
  .put(protect, adminOnly, updateAttendant)
  .delete(protect, adminOnly, deleteAttendant);

module.exports = router;
