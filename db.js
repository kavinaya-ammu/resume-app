const { setTimeout } = require('node:timers');
const mysql = require('mysql2');

const db = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'resumeuser',
  password: process.env.DB_PASSWORD || 'resume1234',
  database: process.env.DB_NAME || 'resumedb',
  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 20,
  connectTimeout: 10000
});

const createTable = `
  CREATE TABLE IF NOT EXISTS profiles (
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
  )
`;

function initializeDatabase(attempt = 1) {
  db.query(createTable, (err) => {
    if (!err) {
      console.log('Connected to MySQL');
      console.log('Table "profiles" ready');
      return;
    }

    console.error('MySQL initialization failed:', err.code || err.message);

    if (attempt >= 6) {
      console.error('MySQL initialization retries exhausted');
      return;
    }

    const delay = Math.min(1000 * 2 ** (attempt - 1), 15000);
    console.log(`Retrying MySQL initialization in ${delay}ms`);

    const timer = setTimeout(() => initializeDatabase(attempt + 1), delay);
    timer.unref();
  });
}

initializeDatabase();

module.exports = db;
