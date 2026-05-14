const { body, validationResult } = require("express-validator");

// Helper to run validation and return errors
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

// Author validators
const authorValidation = [
  body("name").notEmpty().withMessage("Author name is required").trim(),
  body("bio").optional().trim(),
  validate,
];

// Book validators
const bookValidation = [
  body("title").notEmpty().withMessage("Book title is required").trim(),
  body("isbn").optional().trim(),
  body("authors")
    .optional()
    .isArray()
    .withMessage("Authors must be an array of IDs"),
  validate,
];

// Student validators
const studentValidation = [
  body("name").notEmpty().withMessage("Student name is required").trim(),
  body("email")
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Please enter a valid email"),
  body("studentId").notEmpty().withMessage("Student ID is required").trim(),
  validate,
];

// Attendant validators
const attendantValidation = [
  body("name").notEmpty().withMessage("Attendant name is required").trim(),
  body("staffId").notEmpty().withMessage("Staff ID is required").trim(),
  body("email").optional().isEmail().withMessage("Please enter a valid email"),
  body("password")
    .optional()
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  validate,
];

// Borrow validators
const borrowValidation = [
  body("studentId").notEmpty().withMessage("Student ID is required"),
  body("attendantId").notEmpty().withMessage("Attendant ID is required"),
  body("returnDate")
    .notEmpty().withMessage("Return date is required")
    .isISO8601().withMessage("Return date must be a valid date (YYYY-MM-DD)")
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error("Return date must be in the future");
      }
      return true;
    }),
  validate,
];

module.exports = {
  authorValidation,
  bookValidation,
  studentValidation,
  attendantValidation,
  borrowValidation,
};
