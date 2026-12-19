const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'item_purchase_db',
  port: Number(process.env.DB_PORT) || 3306,
  // Needed for MySQL 8 default auth (caching_sha2_password) on local non-TLS connections.
  allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true' || process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === undefined,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

module.exports = pool;
