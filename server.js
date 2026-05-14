require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");

const app = express();

// Connect to MongoDB
connectDB();

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Routes
app.use("/api/authors", require("./routes/authorRoutes"));
app.use("/api/books", require("./routes/bookRoutes"));
app.use("/api/students", require("./routes/studentRoutes"));
app.use("/api/attendants", require("./routes/attendantRoutes"));

// Health check route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "📚 School Library Management API is running",
    version: "1.0.0",
    endpoints: {
      authors: "/api/authors",
      books: "/api/books",
      students: "/api/students",
      attendants: "/api/attendants",
      overdueBooks: "/api/books/overdue",
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
