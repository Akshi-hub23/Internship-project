require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const pool = require("./config/db"); // Import the pool directly
const authRoutes = require("./routes/authRoutes");
const paperRoutes = require("./routes/paperRoutes");
const adminRoutes = require("./routes/adminRoutes");
const { handleMulterError } = require("./middleware/authMiddleware");

const app = express();
// The pool is now managed by the 'db.js' module, no need to call a connect function here.

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Serve uploaded files statically
app.use("/uploads", express.static(path.join(__dirname, "uploads"))); // This will serve both /papers and /payments
app.use(express.static(path.join(__dirname, "public")));

app.use("/api", authRoutes);
app.use("/api", paperRoutes);
app.use("/api", adminRoutes); // Use /api prefix for consistency

// Final error-handling middleware
app.use((err, req, res, next) => {
  console.error("Unhandled Server Error:", err.stack);
  // Ensure a response is sent even if headers were already sent
  if (!res.headersSent) {
    res.status(500).json({ msg: "An unexpected server error occurred." });
  }
});

const PORT = process.env.PORT || 5300;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
