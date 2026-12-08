-- Migrasi untuk database D1 yang sudah berjalan.
-- Lokal : npx wrangler d1 execute maceng-db --local  --file=worker/migrations/0003_site_settings.sql
-- Remote: npx wrangler d1 execute maceng-db --remote --file=worker/migrations/0003_site_settings.sql

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT DEFAULT (datetime('now'))
);
