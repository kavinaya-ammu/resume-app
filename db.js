const mysql = require("mysql2");
const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || "resumeuser",
  password: process.env.DB_PASSWORD || "resume1234",
  database: process.env.DB_NAME || "resumedb",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});
const db = pool.promise();
pool.getConnection((err, connection) => {
  if (err) {
    console.error("❌ MySQL connection failed:", err.message);
    console.error("👉 Check DB_HOST/DB_PORT env vars and that MySQL is reachable.");
  } else {
    console.log("✅ MySQL connected successfully!");
    connection.release();
  }
});
module.exports = db;
