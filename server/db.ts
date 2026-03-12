import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// Ensure the data directory exists
const dbDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Initialize the SQLite database
const db = new Database(path.join(dbDir, 'game.db'));

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS players (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    score INTEGER DEFAULT 1500,
    position INTEGER DEFAULT 0,
    color TEXT DEFAULT '#ffffff',
    avatar TEXT,
    in_jail INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS game_state (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    current_turn_player_id INTEGER,
    status TEXT DEFAULT 'waiting', -- waiting, playing, finished
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(current_turn_player_id) REFERENCES players(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS owned_properties (
    space_index INTEGER PRIMARY KEY,
    owner_id INTEGER NOT NULL,
    FOREIGN KEY(owner_id) REFERENCES players(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS save_slots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    data TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Insert default game state if it doesn't exist
  INSERT OR IGNORE INTO game_state (id, status) VALUES (1, 'waiting');
`);

// Add in_jail column if it doesn't exist (for existing DBs)
try {
  db.exec("ALTER TABLE players ADD COLUMN in_jail INTEGER DEFAULT 0;");
} catch (e) {
  // Column likely already exists
}

export default db;
