//* MySQL-pool som hela appen delar på.

const mysql = require("mysql2/promise");
const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "nordicrent",
  connectionLimit: 5, // Högst 5 anslutningar samtidigt
  dateStrings: true,

  allowPublicKeyRetrieval: true,
});

module.exports = { pool };
