const sql = require('mssql');
require('dotenv').config();

// SQL Server configuration with static TCP port
// This configuration uses port 1434 which will be configured via the setup script
const config = {
  server: 'localhost',
  port: 1434, // Static port configured in SQL Server
  database: 'TodoDB',
  options: {
    trustedConnection: true,
    enableArithAbort: true,
    trustServerCertificate: true,
    encrypt: false,
    instanceName: 'SQLEXPRESS02'
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

let pool = null;

/**
 * Get database connection pool
 * @returns {Promise<sql.ConnectionPool>}
 */
const getConnection = async () => {
  try {
    if (pool) {
      return pool;
    }

    pool = await sql.connect(config);
    console.log('✅ Connected to SQL Server successfully!');
    console.log(`   Server: localhost:1434 (SQLEXPRESS02)`);
    console.log(`   Database: TodoDB`);
    console.log(`   Auth: Windows Authentication`);
    
    return pool;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    throw error;
  }
};

/**
 * Close database connection
 */
const closeConnection = async () => {
  try {
    if (pool) {
      await pool.close();
      pool = null;
      console.log('Database connection closed');
    }
  } catch (error) {
    console.error('Error closing connection:', error);
  }
};

module.exports = {
  sql,
  getConnection,
  closeConnection
};
