
CREATE DATABASE IF NOT EXISTS conference;
USE conference;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  address VARCHAR(255),
  mobile VARCHAR(20),
  accommodation ENUM('Yes', 'No'),
  category VARCHAR(100),
  paymentProof VARCHAR(255),
  role ENUM('user', 'admin') DEFAULT 'user',
  registeredOn TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE papers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT,
  title VARCHAR(255),
  filename VARCHAR(255),
  uploadedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);
