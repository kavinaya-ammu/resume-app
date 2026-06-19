const express = require("express");
const mysql = require("mysql2");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

const db = mysql.createConnection({
  host: "127.0.0.1",
  port: 3306,
  user: "resumeuser",
  password: "resume1234",
  database: "resumedb"
});

db.connect((err) => {
  if (err) {
    console.error("❌ MySQL connection failed:", err.message);
  } else {
    console.log("✅ Connected to MySQL (Docker)");
    db.query(`CREATE TABLE IF NOT EXISTS profiles (id INT AUTO_INCREMENT PRIMARY KEY, full_name VARCHAR(100), email VARCHAR(100), phone VARCHAR(20), location VARCHAR(100), job_title VARCHAR(100), summary TEXT, skills TEXT, experience TEXT, education TEXT, linkedin VARCHAR(200), github VARCHAR(200), submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`, (err) => {
      if (!err) console.log('✅ Table "resumes" ready');
    });
  }
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/profiles", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "profiles.html"));
});

app.post("/api/submit", (req, res) => {
  const { full_name, email, phone, location, job_title, summary, skills, experience, education, linkedin, github } = req.body;
  if (!full_name || !email) return res.status(400).json({ success: false, message: "Name and email required." });
  db.query("INSERT INTO profiles (full_name, email, phone, location, job_title, summary, skills, experience, education, linkedin, github) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
    [full_name, email, phone, location, job_title, summary, skills, experience, education, linkedin, github],
    (err, result) => {
      if (err) return res.status(500).json({ success: false, message: err.message });
      res.json({ success: true, message: "Profile saved!", id: result.insertId });
    });
});

app.get("/api/profiles", (req, res) => {
  db.query("SELECT * FROM profiles ORDER BY id DESC", (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    res.json({ success: true, data: rows });
  });
});

app.delete("/api/profiles/:id", (req, res) => {
  db.query("DELETE FROM profiles WHERE id = ?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    res.json({ success: true, message: "Deleted." });
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server → http://localhost:${PORT}`);
});
