const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../config/db"); // MySQL connection pool
const multer = require("multer");
const path = require("path");
const { handleMulterError } = require("../middleware/authMiddleware");
const { sendEmail } = require("../config/mailer");

const router = express.Router();

// Configure multer for handling payment file uploads with disk storage
const storage = multer.diskStorage({
  destination: path.join(__dirname, "..", "uploads", "payments"), // Use absolute path
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({
  storage: storage,
});

// @route   POST /api/register
// @desc    Register a new user
// @access  Public
router.post(
  "/register",
  upload.single("paymentProof"),
  handleMulterError,
  async (req, res) => {
    const {
      name,
      email,
      password,
      department,
      designation,
      address,
      mobile,
      accommodation,
      category,
    } = req.body;

    // Basic validation
    if (!name || !email || !password) {
      return res.status(400).json({ msg: "Please enter all required fields" });
    }

    try {
      // Hash the password before saving
      const salt = await bcrypt.genSalt(10); // Wait for the salt to be generated
      const hashedPassword = await bcrypt.hash(password, salt); // Wait for the password to be hashed

      const paymentProof = req.file ? req.file.filename : null;

      const sql = `
        INSERT INTO users (name, email, password, department, designation, address, mobile, accommodation, category, paymentProof) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      const values = [
        name,
        email,
        hashedPassword,
        department,
        designation,
        address,
        mobile,
        accommodation,
        category,
        paymentProof,
      ];

      let result;
      try {
        [result] = await pool.query(sql, values);
      } catch (dbError) {
        // Specifically catch database errors, like duplicate entries
        if (dbError.code === "ER_DUP_ENTRY") {
          return res
            .status(409) // 409 Conflict is more appropriate for duplicates
            .json({ msg: "A user with this email already exists." });
        }
        throw dbError; // Re-throw other database errors to be caught by the outer catch
      }

      // Send registration confirmation email
      const subject = "Welcome to NGCST 2025!";
      const html = `
      <h1>Registration Successful!</h1>
      <p>Dear ${name},</p>
      <p>Thank you for registering for the First International Conference on Next-Generation Communication Systems and Technologies (NGCST 2025).</p>
      <p>You can now log in to your dashboard to submit papers and manage your profile.</p>
      <p>We look forward to seeing you at the conference.</p>
    `;
      // We don't need to wait for the email to be sent to respond to the user
      sendEmail(email, subject, html).catch(console.error);

      // Create JWT Payload
      const payload = { id: result.insertId };

      // Sign the token
      jwt.sign(
        payload,
        process.env.JWT_SECRET,
        { expiresIn: "5h" },
        (err, token) => {
          if (err) {
            console.error("JWT Signing Error on Register:", err);
            return res.status(500).json({ msg: "Token generation failed" });
          }
          return res.status(200).json({ token });
        }
      );
    } catch (err) {
      // This outer catch now handles non-database errors (e.g., from bcrypt)
      console.error("Registration process failed:", err);
      res
        .status(500)
        .json({ msg: "An error occurred during the registration process." });
    }
  }
);

// @route   POST /api/login
// @desc    Authenticate user & get token
// @access  Public
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  // Basic validation
  if (!email || !password) {
    return res.status(400).json({ msg: "Please provide email and password" });
  }

  try {
    const sql = "SELECT * FROM users WHERE email = ?";
    const [rows] = await pool.query(sql, [email]);

    if (rows.length === 0) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    const user = rows[0];

    // Compare provided password with the hashed password from the database
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    const payload = { id: user.id };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: "5h" },
      (err, token) => {
        if (err) {
          console.error("JWT Signing Error on Login:", err);
          return res.status(500).json({ msg: "Token generation failed" });
        }
        return res.json({ token });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
