CREATE DATABASE IF NOT EXISTS resumedb;
USE resumedb;

CREATE TABLE IF NOT EXISTS profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  location VARCHAR(100),
  job_title VARCHAR(100),
  summary TEXT,
  skills TEXT,
  experience TEXT,
  education TEXT,
  linkedin VARCHAR(200),
  github VARCHAR(200),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
