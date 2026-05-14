const express = require("express");
const router = express.Router();
const { createStudent, getAllStudents, getStudentById } = require("../controllers/studentController");
const { studentValidation } = require("../middleware/validators");

router.route("/").get(getAllStudents).post(studentValidation, createStudent);
router.route("/:id").get(getStudentById);

module.exports = router;
