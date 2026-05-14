const Book = require("../models/Book");
const Student = require("../models/Student");
const LibraryAttendant = require("../models/LibraryAttendant");

// Helper to build populated book query
const populateBook = (query) =>
  query
    .populate("authors", "name bio")
    .populate("borrowedBy", "name email studentId")
    .populate("issuedBy", "name staffId");

// @desc    Create a new book
// @route   POST /api/books
const createBook = async (req, res) => {
  try {
    const { title, isbn, authors } = req.body;

    // Prevent duplicate ISBN
    if (isbn) {
      const existing = await Book.findOne({ isbn });
      if (existing) {
        return res.status(409).json({ success: false, message: "A book with this ISBN already exists" });
      }
    }

    const book = await Book.create({ title, isbn, authors: authors || [] });
    const populated = await populateBook(Book.findById(book._id));
    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all books with pagination and search
// @route   GET /api/books?page=1&limit=10&search=title&status=IN
const getAllBooks = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, overdue } = req.query;
    const query = {};

    // Filter by status
    if (status && ["IN", "OUT"].includes(status.toUpperCase())) {
      query.status = status.toUpperCase();
    }

    // Search by title
    if (search) {
      query.title = { $regex: search, $options: "i" };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Book.countDocuments(query);

    let books = await populateBook(
      Book.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit))
    );

    // Filter overdue books (bonus)
    if (overdue === "true") {
      books = books.filter(
        (b) => b.status === "OUT" && b.returnDate && new Date() > new Date(b.returnDate)
      );
    }

    res.status(200).json({
      success: true,
      count: books.length,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      data: books,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get a single book by ID
// @route   GET /api/books/:id
const getBookById = async (req, res) => {
  try {
    const book = await populateBook(Book.findById(req.params.id));
    if (!book) {
      return res.status(404).json({ success: false, message: "Book not found" });
    }

    const response = { success: true, data: book };

    // If book is OUT, include borrow details
    if (book.status === "OUT") {
      response.borrowDetails = {
        student: book.borrowedBy,
        issuedBy: book.issuedBy,
        returnDate: book.returnDate,
        isOverdue: book.isOverdue,
      };
    }

    res.status(200).json(response);
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "Invalid book ID" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a book
// @route   PUT /api/books/:id
const updateBook = async (req, res) => {
  try {
    const { title, isbn, authors } = req.body;

    // Check duplicate ISBN (excluding current book)
    if (isbn) {
      const existing = await Book.findOne({ isbn, _id: { $ne: req.params.id } });
      if (existing) {
        return res.status(409).json({ success: false, message: "A book with this ISBN already exists" });
      }
    }

    const book = await populateBook(
      Book.findByIdAndUpdate(
        req.params.id,
        { title, isbn, authors },
        { new: true, runValidators: true }
      )
    );

    if (!book) {
      return res.status(404).json({ success: false, message: "Book not found" });
    }
    res.status(200).json({ success: true, data: book });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "Invalid book ID" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a book
// @route   DELETE /api/books/:id
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: "Book not found" });
    }
    if (book.status === "OUT") {
      return res.status(400).json({ success: false, message: "Cannot delete a book that is currently borrowed" });
    }
    await Book.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Book deleted successfully" });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "Invalid book ID" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Borrow a book
// @route   POST /api/books/:id/borrow
const borrowBook = async (req, res) => {
  try {
    const { studentId, attendantId, returnDate } = req.body;

    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: "Book not found" });
    }
    if (book.status === "OUT") {
      return res.status(400).json({ success: false, message: "Book is already borrowed and not available" });
    }

    // Validate student exists
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    // Validate attendant exists
    const attendant = await LibraryAttendant.findById(attendantId);
    if (!attendant) {
      return res.status(404).json({ success: false, message: "Library attendant not found" });
    }

    // Update book
    book.status = "OUT";
    book.borrowedBy = studentId;
    book.issuedBy = attendantId;
    book.returnDate = new Date(returnDate);
    await book.save();

    const updatedBook = await populateBook(Book.findById(book._id));

    res.status(200).json({
      success: true,
      message: `Book successfully borrowed by ${student.name}`,
      data: updatedBook,
      borrowDetails: {
        student: updatedBook.borrowedBy,
        issuedBy: updatedBook.issuedBy,
        returnDate: updatedBook.returnDate,
      },
    });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "Invalid ID format" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Return a book
// @route   POST /api/books/:id/return
const returnBook = async (req, res) => {
  try {
    const book = await populateBook(Book.findById(req.params.id));
    if (!book) {
      return res.status(404).json({ success: false, message: "Book not found" });
    }
    if (book.status === "IN") {
      return res.status(400).json({ success: false, message: "Book is already in the library" });
    }

    const wasOverdue = book.isOverdue;
    const previousBorrower = book.borrowedBy;

    // Clear borrowing info
    book.status = "IN";
    book.borrowedBy = null;
    book.issuedBy = null;
    book.returnDate = null;
    await book.save();

    res.status(200).json({
      success: true,
      message: `Book successfully returned${wasOverdue ? " (was overdue)" : ""}`,
      wasOverdue,
      returnedBy: previousBorrower,
      data: await populateBook(Book.findById(book._id)),
    });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "Invalid book ID" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all overdue books
// @route   GET /api/books/overdue
const getOverdueBooks = async (req, res) => {
  try {
    const books = await populateBook(
      Book.find({ status: "OUT", returnDate: { $lt: new Date() } })
    );

    const overdueBooks = books.map((b) => ({
      ...b.toJSON(),
      daysOverdue: Math.floor((new Date() - new Date(b.returnDate)) / (1000 * 60 * 60 * 24)),
    }));

    res.status(200).json({
      success: true,
      count: overdueBooks.length,
      data: overdueBooks,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createBook,
  getAllBooks,
  getBookById,
  updateBook,
  deleteBook,
  borrowBook,
  returnBook,
  getOverdueBooks,
};
