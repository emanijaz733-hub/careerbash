// config/db.js — MySQL connection pool (promise API)
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'careerbash',
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: true
});

// Quick sanity check on boot
pool.getConnection()
  .then(c => { console.log('✅ MySQL connected'); c.release(); })
  .catch(err => console.error('❌ MySQL connection failed:', err.message));

module.exports = pool;
