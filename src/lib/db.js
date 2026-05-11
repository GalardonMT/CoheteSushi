import Database from 'better-sqlite3';
import { join } from 'path';

const dbPath = join(process.cwd(), 'sqlite.db');
const db = new Database(dbPath);

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS menus (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    image_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    is_featured INTEGER DEFAULT 0,
    category_id INTEGER,
    FOREIGN KEY(category_id) REFERENCES categories(id)
  );
`);

// Auto-migration: ensure all columns exist
function ensureColumn(table, column, type, defaultValue = null) {
  const columns = db.pragma(`table_info(${table})`);
  const exists = columns.some(c => c.name === column);
  if (!exists) {
    const def = defaultValue !== null ? ` DEFAULT ${defaultValue}` : '';
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}${def}`);
  }
}

// Run migrations
ensureColumn('menus', 'is_featured', 'INTEGER', '0');
ensureColumn('menus', 'category_id', 'INTEGER');
ensureColumn('menus', 'description', 'TEXT');
ensureColumn('menus', 'image_url', 'TEXT');

export default db;
