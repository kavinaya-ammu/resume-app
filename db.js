const mysql = require('mysql2');

// In Kubernetes, DB_HOST will be the MySQL Service name (e.g. "mysql-service"),
// resolved automatically by cluster DNS. Locally (docker-compose), it's
// 127.0.0.1 on the published port. Defaults below match docker-compose.yaml
// so `npm start` still works unchanged on your laptop.
const db = mysql.createConnection({
  host: process.env.DB_HOST || '127.0.0.1',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'resumeuser',
  password: process.env.DB_PASSWORD || 'resume1234',
  database: process.env.DB_NAME || 'resumedb'
});

db.connect((err) => {
  if (err) {
    console.error('MySQL connection failed:', err.message);
    return;
  }
  console.log(`Connected to MySQL at ${process.env.DB_HOST || '127.0.0.1'}`);
  db.query(
    `CREATE TABLE IF NOT EXISTS profiles (
      id INT AUTO_INCREMENT PRIMARY KEY,
      full_name VARCHAR(100),
      email VARCHAR(100),
      phone VARCHAR(20),
      location VARCHAR(100),
      job_title VARCHAR(100),
      summary TEXT,
      skills TEXT,
      experience TEXT,
      education TEXT,
      linkedin VARCHAR(200),
      github VARCHAR(200),
      submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    (err2) => {
      if (!err2) console.log('Table "profiles" ready');
    }
  );
});

module.exports = db;
