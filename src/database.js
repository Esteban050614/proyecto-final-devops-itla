const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

function createDatabase(dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'tareas.db')) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(path.resolve(dbPath)), { recursive: true });
  }

  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS tareas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL CHECK(length(trim(titulo)) > 0),
      completada INTEGER NOT NULL DEFAULT 0 CHECK(completada IN (0, 1)),
      creada_en TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  return db;
}

module.exports = { createDatabase };
