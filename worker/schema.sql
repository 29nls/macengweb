-- Skema D1 untuk Cloudflare Worker (mirror dari server/index.js).
-- Lokal : npx wrangler d1 execute maceng-db --local  --file=worker/schema.sql
-- Remote: npx wrangler d1 execute maceng-db --remote --file=worker/schema.sql
CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  Title TEXT, Description TEXT, Img TEXT, Link TEXT, Github TEXT,
  TechStack TEXT DEFAULT '[]', Features TEXT DEFAULT '[]',
  Problem TEXT DEFAULT '', Role TEXT DEFAULT '', Impact TEXT DEFAULT '',
  is_published INTEGER DEFAULT 1, order_index INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS certificates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  Img TEXT, created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  content TEXT NOT NULL, user_name TEXT NOT NULL, profile_image TEXT,
  is_pinned INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  admin_reply TEXT DEFAULT '',
  replied_at TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL, role TEXT DEFAULT 'admin'
);
CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT DEFAULT (datetime('now'))
);
