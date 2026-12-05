import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

export const filename = resolve(process.env.REDLINE_DB || '.data/store.sqlite')
mkdirSync(dirname(filename), { recursive: true, mode: 0o700 })
export const db = new DatabaseSync(filename)
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 5000;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin'))
  ) STRICT;
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  ) STRICT;
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    brand TEXT NOT NULL,
    description TEXT NOT NULL,
    image TEXT NOT NULL,
    price_cents INTEGER NOT NULL CHECK (price_cents > 0)
  ) STRICT;
`)


// Keep products from existing stores and leave their stock unset until an admin adjusts it.
db.exec('BEGIN IMMEDIATE')
try {
  const columns = db.prepare('PRAGMA table_info(products)').all()
  if (!columns.some(column => column.name === 'stock')) {
    db.exec('ALTER TABLE products ADD COLUMN stock INTEGER CHECK (stock BETWEEN 0 AND 2147483647)')
  }
  db.exec('COMMIT')
} catch (error) {
  db.exec('ROLLBACK')
  throw error
}
