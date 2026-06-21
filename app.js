const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/profiles', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'profiles.html'));
});

app.post('/api/submit', (req, res) => {
  const {
    full_name, email, phone, location, job_title,
    summary, skills, experience, education, linkedin, github
  } = req.body;

  if (!full_name || !email) {
    return res.status(400).json({ success: false, message: 'Name and email required.' });
  }

  db.query(
    `INSERT INTO profiles
      (full_name, email, phone, location, job_title, summary, skills, experience, education, linkedin, github)
     VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
    [full_name, email, phone, location, job_title, summary, skills, experience, education, linkedin, github],
    (err, result) => {
      if (err) return res.status(500).json({ success: false, message: err.message });
      res.json({ success: true, message: 'Profile saved!', id: result.insertId });
    }
  );
});

app.get('/api/profiles', (req, res) => {
  db.query('SELECT * FROM profiles ORDER BY id DESC', (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    res.json({ success: true, data: rows });
  });
});

app.delete('/api/profiles/:id', (req, res) => {
  db.query('DELETE FROM profiles WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    res.json({ success: true, message: 'Deleted.' });
  });
});

module.exports = app;
