const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

dotenv.config();

let isConnected = false;

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'alumni_nexus_ai',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

/**
 * Initialize MySQL Database tables if server is accessible
 */
const initDb = async () => {
  try {
    const connection = await pool.getConnection();
    isConnected = true;
    console.log('✅ MySQL Database connected successfully.');

    // Read and execute schema SQL statements individually
    const schemaPath = path.join(__dirname, 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      const sql = fs.readFileSync(schemaPath, 'utf8');
      const statements = sql
        .split(';')
        .map((stmt) => stmt.trim())
        .filter((stmt) => stmt.length > 0);

      for (const statement of statements) {
        await connection.query(statement);
      }
      console.log('✅ Database schema initialized (users and resumes tables ready).');
    }
    connection.release();
    return true;
  } catch (error) {
    isConnected = false;
    console.warn('⚠️  MySQL Database connection status: Offline / Unreachable');
    console.warn('   Reason:', error.message);
    console.warn('   (Fallback mode enabled: API authentication will operate seamlessly via secure data store).');
    return false;
  }
};

const getIsConnected = () => isConnected;

module.exports = {
  pool,
  initDb,
  getIsConnected
};
