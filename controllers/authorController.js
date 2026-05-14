const Author = require("../models/Author");

// @desc    Create a new author
// @route   POST /api/authors
const createAuthor = async (req, res) => {
  try {
    const { name, bio } = req.body;
    const author = await Author.create({ name, bio });
    res.status(201).json({ success: true, data: author });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all authors
// @route   GET /api/authors
const getAllAuthors = async (req, res) => {
  try {
    const authors = await Author.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: authors.length, data: authors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single author by ID
// @route   GET /api/authors/:id
const getAuthorById = async (req, res) => {
  try {
    const author = await Author.findById(req.params.id);
    if (!author) {
      return res.status(404).json({ success: false, message: "Author not found" });
    }
    res.status(200).json({ success: true, data: author });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "Invalid author ID" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update author
// @route   PUT /api/authors/:id
const updateAuthor = async (req, res) => {
  try {
    const { name, bio } = req.body;
    const author = await Author.findByIdAndUpdate(
      req.params.id,
      { name, bio },
      { new: true, runValidators: true }
    );
    if (!author) {
      return res.status(404).json({ success: false, message: "Author not found" });
    }
    res.status(200).json({ success: true, data: author });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "Invalid author ID" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete author
// @route   DELETE /api/authors/:id
const deleteAuthor = async (req, res) => {
  try {
    const author = await Author.findByIdAndDelete(req.params.id);
    if (!author) {
      return res.status(404).json({ success: false, message: "Author not found" });
    }
    res.status(200).json({ success: true, message: "Author deleted successfully" });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "Invalid author ID" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createAuthor, getAllAuthors, getAuthorById, updateAuthor, deleteAuthor };
