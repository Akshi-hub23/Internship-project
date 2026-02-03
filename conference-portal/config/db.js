// In config/db.js

const mysql = require("mysql2/promise");
require("dotenv").config(); // Make sure your .env file is in the root

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

console.log("MySQL Connection Pool created successfully.");

// Export the pool to be used in other parts of your application
module.exports = pool;
