const express = require("express");
const router = express.Router();
const {
  createBook,
  getAllBooks,
  getBookById,
  updateBook,
  deleteBook,
  borrowBook,
  returnBook,
  getOverdueBooks,
} = require("../controllers/bookController");
const { bookValidation, borrowValidation } = require("../middleware/validators");

// Special routes first (before :id to avoid conflicts)
router.get("/overdue", getOverdueBooks);

router.route("/").get(getAllBooks).post(bookValidation, createBook);
router.route("/:id").get(getBookById).put(bookValidation, updateBook).delete(deleteBook);
router.post("/:id/borrow", borrowValidation, borrowBook);
router.post("/:id/return", returnBook);

module.exports = router;
