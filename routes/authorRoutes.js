const express = require("express");
const router = express.Router();
const {
  createAuthor,
  getAllAuthors,
  getAuthorById,
  updateAuthor,
  deleteAuthor,
} = require("../controllers/authorController");
const { authorValidation } = require("../middleware/validators");

router.route("/").get(getAllAuthors).post(authorValidation, createAuthor);
router.route("/:id").get(getAuthorById).put(authorValidation, updateAuthor).delete(deleteAuthor);

module.exports = router;
