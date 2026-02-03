const jwt = require("jsonwebtoken");
const pool = require("../config/db"); // MySQL connection pool

const protect = async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer")) {
    try {
      // Get token from header
      token = authHeader.split(" ")[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Attach user to the request object (without the password)
      const [rows] = await pool.query(
        "SELECT id, name, email, role FROM users WHERE id = ?",
        [decoded.id]
      );

      // Check if user still exists
      if (rows.length === 0) {
        return res
          .status(401)
          .json({ message: "Not authorized, user not found" });
      }

      req.user = rows[0];

      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({ message: "Not authorized, token failed" });
    }
  }

  if (!token) {
    res.status(401).json({ message: "Not authorized, no token" });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Not authorized as an admin" });
  }
};

const handleMulterError = (err, req, res, next) => {
  if (err instanceof require("multer").MulterError) {
    // A Multer error occurred when uploading.
    return res.status(400).json({ msg: `File Upload Error: ${err.message}` });
  } else if (err) {
    // An unknown error occurred when uploading.
    return res
      .status(500)
      .json({ msg: `Unknown upload error: ${err.message}` });
  }
  next();
};

module.exports = { protect, admin, handleMulterError };
