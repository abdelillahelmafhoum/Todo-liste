const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

// Database file path
const DB_PATH = path.join(__dirname, '..', 'database', 'todo.db');

let db = null;
let SQL = null;

/**
 * Initialize SQL.js and database
 * @returns {Promise<Database>}
 */
const initDatabase = async () => {
  if (db) {
    return db;
  }

  // Initialize SQL.js
  SQL = await initSqlJs();

  // Create database directory if it doesn't exist
  const dbDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  // Load existing database or create new one
  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
    console.log('✅ Loaded existing SQLite database!');
  } else {
    db = new SQL.Database();
    console.log('✅ Created new SQLite database!');
    initializeSchema();
  }

  console.log(`   Database file: ${DB_PATH}`);

  // Verify tables exist, if not initialize
  const tables = db.exec("SELECT name FROM sqlite_master WHERE type='table'");
  if (tables.length === 0 || tables[0].values.length < 2) {
    initializeSchema();
  }

  // Show counts
  const userCount = db.exec('SELECT COUNT(*) as count FROM Users')[0]?.values[0][0] || 0;
  const taskCount = db.exec('SELECT COUNT(*) as count FROM Tasks')[0]?.values[0][0] || 0;
  console.log(`   Users: ${userCount}`);
  console.log(`   Tasks: ${taskCount}`);

  return db;
};

/**
 * Initialize database schema
 */
const initializeSchema = () => {
  console.log('🔄 Initializing database schema...');

  // Create Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS Users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password TEXT,
      role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('root', 'user')),
      name TEXT,
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now'))
    )
  `);

  // Create Tasks table
  db.run(`
    CREATE TABLE IF NOT EXISTS Tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      category TEXT,
      priority TEXT CHECK (priority IN ('haute', 'moyenne', 'basse')),
      completed INTEGER DEFAULT 0,
      createdBy TEXT NOT NULL,
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now'))
    )
  `);

  // Create indexes
  db.run('CREATE INDEX IF NOT EXISTS IX_Tasks_CreatedBy ON Tasks(createdBy)');
  db.run('CREATE INDEX IF NOT EXISTS IX_Tasks_Completed ON Tasks(completed)');

  // Insert default ROOT user
  try {
    db.run("INSERT OR IGNORE INTO Users (email, role, name) VALUES ('root', 'root', 'Administrateur')");
  } catch (e) { }

  // Insert sample tasks
  try {
    const existingTasks = db.exec('SELECT COUNT(*) FROM Tasks')[0]?.values[0][0] || 0;
    if (existingTasks === 0) {
      db.run("INSERT INTO Tasks (title, description, category, priority, completed, createdBy) VALUES ('Réviser React Native', 'Revoir les concepts de base et les hooks', 'Travail', 'haute', 0, 'root')");
      db.run("INSERT INTO Tasks (title, description, category, priority, completed, createdBy) VALUES ('Faire les courses', 'Acheter des légumes et fruits frais', 'Perso', 'moyenne', 0, 'root')");
      db.run("INSERT INTO Tasks (title, description, category, priority, completed, createdBy) VALUES ('Préparer présentation PFE', 'Créer les slides pour la soutenance', 'Travail', 'haute', 1, 'root')");
    }
  } catch (e) { }

  saveDatabase();
  console.log('✅ Database schema initialized');
};

/**
 * Save database to file
 */
const saveDatabase = () => {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  }
};

/**
 * Get database instance (sync wrapper)
 * @returns {Database}
 */
const getDatabase = () => {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return {
    // Wrapper to match expected API
    prepare: (sql) => ({
      get: (...params) => {
        const result = db.exec(sql, params);
        if (result.length === 0) return null;
        const columns = result[0].columns;
        const values = result[0].values[0];
        if (!values) return null;
        const row = {};
        columns.forEach((col, i) => row[col] = values[i]);
        return row;
      },
      all: (...params) => {
        const result = db.exec(sql, params);
        if (result.length === 0) return [];
        const columns = result[0].columns;
        return result[0].values.map(values => {
          const row = {};
          columns.forEach((col, i) => row[col] = values[i]);
          return row;
        });
      },
      run: (...params) => {
        db.run(sql, params);
        saveDatabase();
        return { lastInsertRowid: db.exec('SELECT last_insert_rowid()')[0]?.values[0][0] };
      }
    }),
    exec: (sql) => db.exec(sql),
    run: (sql, params) => { db.run(sql, params); saveDatabase(); }
  };
};

/**
 * Get connection (async wrapper for compatibility)
 * @returns {Promise<Database>}
 */
const getConnection = async () => {
  await initDatabase();
  return getDatabase();
};

/**
 * Close database connection
 */
const closeConnection = async () => {
  if (db) {
    saveDatabase();
    db.close();
    db = null;
    console.log('Database connection closed');
  }
};

module.exports = {
  initDatabase,
  getDatabase,
  getConnection,
  closeConnection,
  saveDatabase,
};
