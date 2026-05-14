const Student = require("../models/Student");
const Book = require("../models/Book");

// @desc    Create a student
// @route   POST /api/students
const createStudent = async (req, res) => {
  try {
    const { name, email, studentId } = req.body;

    const existing = await Student.findOne({ $or: [{ email }, { studentId }] });
    if (existing) {
      const field = existing.email === email ? "email" : "studentId";
      return res.status(409).json({ success: false, message: `A student with this ${field} already exists` });
    }

    const student = await Student.create({ name, email, studentId });
    res.status(201).json({ success: true, data: student });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(409).json({ success: false, message: `Duplicate value for field: ${field}` });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all students
// @route   GET /api/students
const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: students.length, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get a single student
// @route   GET /api/students/:id
const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    // Get books currently borrowed by this student
    const borrowedBooks = await Book.find({ borrowedBy: student._id, status: "OUT" })
      .populate("authors", "name")
      .select("title isbn status returnDate");

    res.status(200).json({
      success: true,
      data: student,
      currentlyBorrowed: borrowedBooks,
      borrowedCount: borrowedBooks.length,
    });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "Invalid student ID" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createStudent, getAllStudents, getStudentById };
