// routes/books.js
const express = require('express');
const router = express.Router();
const Book = require('../models/Book');

// 1. GET ALL BOOKS (With Search & Pagination) [cite: 62-63]
router.get('/', async (req, res) => {
  try {
    const { author, genre, page = 1, limit = 10 } = req.query;
    
    // Build search query object
    let query = {};
    if (author) query.author = new RegExp(author, 'i'); // 'i' makes it case-insensitive
    if (genre) query.genre = new RegExp(genre, 'i');

    // Execute query with pagination
    const books = await Book.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Book.countDocuments(query);

    res.status(200).json({
      books,
      totalPages: Math.ceil(count / limit),
      currentPage: page
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 2. GET SINGLE BOOK BY ID
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.status(200).json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 3. ADD A NEW BOOK [cite: 48, 52]
router.post('/', async (req, res) => {
  const { title, author, price, genre, publishedDate, inStock } = req.body;

  // Manual Validation for required fields
  if (!title || !author || !price) {
    return res.status(400).json({ message: 'Title, Author, and Price are required' });
  }

  const book = new Book({
    title,
    author,
    price,
    genre,
    publishedDate,
    inStock
  });

  try {
    const newBook = await book.save();
    res.status(201).json(newBook);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 4. UPDATE A BOOK
router.put('/:id', async (req, res) => {
  try {
    const updatedBook = await Book.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true } // returns the updated document
    );
    if (!updatedBook) return res.status(404).json({ message: 'Book not found' });
    res.status(200).json(updatedBook);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 5. DELETE A BOOK
router.delete('/:id', async (req, res) => {
  try {
    const deletedBook = await Book.findByIdAndDelete(req.params.id);
    if (!deletedBook) return res.status(404).json({ message: 'Book not found' });
    res.status(200).json({ message: 'Book deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;