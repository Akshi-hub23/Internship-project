const express = require("express");
const pool = require("../config/db"); // Import MySQL pool
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { protect, admin } = require("../middleware/authMiddleware");
const { sendEmail } = require("../config/mailer");
const router = express.Router();

// @route   POST /api/admin/login
// @desc    Authenticate admin and get token
// @access  Public
router.post("/admin/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const [users] = await pool.query("SELECT * FROM users WHERE email = ?", [
      email,
    ]);
    const user = users[0];

    if (user && (await bcrypt.compare(password, user.password))) {
      // Check if the user is an admin
      if (user.role !== "admin") {
        return res.status(403).json({ msg: "Access denied. Not an admin." });
      }

      res.json({
        token: jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
          expiresIn: "1h",
        }),
      });
    } else {
      res.status(401).json({ msg: "Invalid credentials" });
    }
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// Get all papers
// We chain the middleware: protect runs first, then admin.
router.get("/admin/papers", protect, admin, async (req, res) => {
  try {
    // SQL JOIN to get paper details along with the author's name and email
    const sql = `
      SELECT 
        p.id, p.title, p.filename, p.uploadedAt, p.status,
        u.name as authorName, u.email as authorEmail 
      FROM papers p 
      JOIN users u ON p.userId = u.id 
      ORDER BY p.uploadedAt DESC`;

    const [papers] = await pool.query(sql);
    res.json(papers);
  } catch (err) {
    console.error("Failed to fetch papers for admin:", err);
    res.status(500).json({ message: "Failed to fetch papers" });
  }
});

async function handlePaperStatusChange(paperId, newStatus, res) {
  // 1. Get paper and user details for the email
  const [papers] = await pool.query(
    `SELECT p.title, u.email, u.name 
     FROM papers p 
     JOIN users u ON p.userId = u.id 
     WHERE p.id = ?`,
    [paperId]
  );

  if (papers.length === 0) {
    return res.status(404).json({ message: "Paper not found" });
  }

  const { title, email, name } = papers[0];

  // 2. Update paper status in the database
  await pool.query("UPDATE papers SET status = ? WHERE id = ?", [
    newStatus,
    paperId,
  ]);

  // 3. Send the appropriate email
  const subject =
    newStatus === "Approved"
      ? "Your Paper Submission has been Approved!"
      : "Update on Your NGCST 2025 Paper Submission";
  const html =
    newStatus === "Approved"
      ? `<p>Congratulations! Your paper, "<strong>${title}</strong>", has been approved.</p>`
      : `<p>We regret to inform you that your paper, "<strong>${title}</strong>", was not accepted.</p>`;

  sendEmail(email, subject, `<h1>Update for ${name}</h1>${html}`).catch(
    console.error
  );

  res.json({ message: `Paper ${newStatus.toLowerCase()}` });
}

// Approve paper
router.put("/admin/paper/:id/approve", protect, admin, async (req, res) => {
  try {
    await handlePaperStatusChange(req.params.id, "Approved", res);
  } catch (err) {
    console.error("Failed to approve paper:", err);
    res.status(500).json({ message: "Failed to approve" });
  }
});

// Reject paper
router.put("/admin/paper/:id/reject", protect, admin, async (req, res) => {
  try {
    await handlePaperStatusChange(req.params.id, "Rejected", res);
  } catch (err) {
    console.error("Failed to reject paper:", err);
    res.status(500).json({ message: "Failed to reject" });
  }
});

// Get all users (Admin only)
router.get("/admin/users", protect, admin, async (req, res) => {
  try {
    // Updated to include mobile and accommodation details
    const sql = `
      SELECT id, name, email, role, department, designation, address, mobile, accommodation, category, paymentProof, registeredOn 
      FROM users ORDER BY registeredOn DESC
    `;
    const [users] = await pool.query(sql);
    res.json(users);
  } catch (err) {
    console.error("Failed to fetch users for admin:", err);
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

// @route   DELETE /api/admin/user/:id
// @desc    Delete a user
// @access  Admin
const fs = require("fs").promises;
const path = require("path");
router.delete("/admin/user/:id", protect, admin, async (req, res) => {
  try {
    console.log(`Admin delete user route hit for ID: ${req.params.id}`);
    const userIdToDelete = parseInt(req.params.id, 10); // Ensure ID is a number
    const adminUserId = req.user.id;

    // Prevent admin from deleting their own account
    if (userIdToDelete === adminUserId) {
      return res
        .status(400)
        .json({ message: "You cannot delete your own account." });
    } else {
      console.log(
        `Attempting to delete user ${userIdToDelete}. Admin ID: ${adminUserId}`
      );
    }

    // Find user to get paymentProof filename for deletion
    const [users] = await pool.query(
      "SELECT paymentProof FROM users WHERE id = ?",
      [userIdToDelete]
    );

    console.log("Payment proof query result:", users);
    if (users.length === 0) {
      return res.status(404).json({ message: "User not found." });
    }

    const user = users[0];
    if (user.paymentProof) {
      const filePath = path.join(
        __dirname,
        "..",
        "uploads",
        "payments",
        user.paymentProof
      );
      try {
        await fs.unlink(filePath);
        console.log(`Deleted payment proof: ${user.paymentProof}`);
      } catch (fileErr) {
        // Log the error but don't stop the process if the file is already gone or inaccessible
        console.warn(
          `Warning: Failed to delete payment proof file (${user.paymentProof}): ${fileErr.message}. Continuing user deletion.`
        );
      }
    }

    // The papers table has ON DELETE CASCADE, so no explicit deletion of papers is needed here.
    // The database will handle it automatically when the user is deleted.
    console.log(`Executing DELETE FROM users WHERE id = ${userIdToDelete}`);
    const sql = "DELETE FROM users WHERE id = ?";
    const [result] = await pool.query(sql, [userIdToDelete]);

    console.log("DELETE FROM users query result:", result);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "User not found." });
    }

    res.json({ message: "User deleted successfully." });
  } catch (err) {
    console.error("Failed to delete user:", err);
    res.status(500).json({ message: `Failed to delete user: ${err.message}` }); // Provide more specific error
  }
});

module.exports = router;
