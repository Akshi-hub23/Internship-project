const express = require("express");
const multer = require("multer");
const pool = require("../config/db"); // Import MySQL connection pool
const path = require("path");
const fs = require("fs").promises;
const { protect, handleMulterError } = require("../middleware/authMiddleware");
const router = express.Router();

// Multer setup
const storage = multer.diskStorage({
  destination: path.join(__dirname, "..", "uploads", "papers"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    // Accept PDFs only
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      // Reject other files and create a specific error
      cb(new Error("Only PDF files are allowed for paper submissions."), false);
    }
  },
});

// Upload paper
router.post(
  "/paper/upload",
  protect,
  upload.single("paper"),
  handleMulterError,
  async (req, res) => {
    try {
      const { title } = req.body;
      const userId = req.user.id; // From JWT middleware
      const filename = req.file.filename; // From multer

      if (!title || !filename) {
        return res
          .status(400)
          .json({ message: "Title and file are required." });
      }

      const sql =
        "INSERT INTO papers (userId, title, filename) VALUES (?, ?, ?)";
      const [result] = await pool.query(sql, [userId, title, filename]);

      res.status(201).json({
        message: "Paper uploaded successfully",
        paperId: result.insertId,
      });
    } catch (err) {
      console.error("Paper upload failed:", err);
      res.status(500).json({ message: "Server error during paper upload" });
    }
  }
);

// Get user's papers
router.get("/paper/mine", protect, async (req, res) => {
  try {
    const sql =
      "SELECT * FROM papers WHERE userId = ? ORDER BY uploadedAt DESC";
    const [papers] = await pool.query(sql, [req.user.id]);
    res.json(papers);
  } catch (err) {
    console.error("Failed to fetch user papers:", err);
    res.status(500).json({ message: "Failed to fetch papers" });
  }
});

// @route   GET /api/paper/:id
// @desc    Get a single paper by ID
// @access  Private
router.get("/paper/:id", protect, async (req, res) => {
  try {
    const sql = "SELECT * FROM papers WHERE id = ? AND userId = ?";
    const [papers] = await pool.query(sql, [req.params.id, req.user.id]);

    if (papers.length === 0) {
      return res
        .status(404)
        .json({ message: "Paper not found or you are not the owner." });
    }

    res.json(papers[0]);
  } catch (err) {
    console.error("Failed to fetch paper:", err);
    res.status(500).json({ message: "Failed to fetch paper" });
  }
});

// @route   PUT /api/paper/:id
// @desc    Update a paper
// @access  Private
router.put(
  "/paper/:id",
  protect,
  upload.single("paper"),
  handleMulterError,
  async (req, res) => {
    try {
      const { title } = req.body;
      const paperId = req.params.id;
      const userId = req.user.id;

      // 1. Verify ownership and status
      const [papers] = await pool.query(
        "SELECT * FROM papers WHERE id = ? AND userId = ?",
        [paperId, userId]
      );

      if (papers.length === 0) {
        return res
          .status(404)
          .json({ message: "Paper not found or you are not the owner." });
      }

      const paper = papers[0];
      if (paper.status !== "Pending") {
        return res
          .status(403)
          .json({
            message: "Cannot edit a paper that has already been reviewed.",
          });
      }

      // 2. Prepare update data
      const newFilename = req.file ? req.file.filename : paper.filename;
      const newTitle = title || paper.title;

      // 3. Update the database
      const sql = "UPDATE papers SET title = ?, filename = ? WHERE id = ?";
      await pool.query(sql, [newTitle, newFilename, paperId]);

      // 4. If a new file was uploaded, delete the old one
      if (req.file && paper.filename) {
        await fs.unlink(
          path.join(__dirname, "..", "uploads", "papers", paper.filename)
        );
      }

      res.json({ message: "Paper updated successfully." });
    } catch (err) {
      console.error("Paper update failed:", err);
      res.status(500).json({ message: "Server error during paper update" });
    }
  }
);

module.exports = router;
