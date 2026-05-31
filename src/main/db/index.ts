import Database from 'better-sqlite3'
import path from 'path'
import { app } from 'electron'

const dbPath = path.join(app.getPath('userData'), 'dihon.db')
export const db = new Database(dbPath)

export function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS manga (
      id TEXT PRIMARY KEY,
      source_id TEXT NOT NULL,
      title TEXT NOT NULL,
      cover TEXT,
      description TEXT,
      author TEXT,
      status TEXT,
      genres TEXT,
      in_library INTEGER DEFAULT 0,
      added_at INTEGER,
      last_read_at INTEGER,
      UNIQUE(id, source_id)
    );

    CREATE TABLE IF NOT EXISTS chapters (
      id TEXT PRIMARY KEY,
      manga_id TEXT NOT NULL,
      source_id TEXT NOT NULL,
      title TEXT,
      number REAL,
      volume REAL,
      uploaded_at INTEGER,
      FOREIGN KEY (manga_id) REFERENCES manga(id)
    );

    CREATE TABLE IF NOT EXISTS reading_progress (
      chapter_id TEXT PRIMARY KEY,
      manga_id TEXT NOT NULL,
      page INTEGER DEFAULT 0,
      total_pages INTEGER,
      completed INTEGER DEFAULT 0,
      last_read_at INTEGER,
      FOREIGN KEY (chapter_id) REFERENCES chapters(id)
    );
  `)
  console.log('Database initialized at:', dbPath)
}
