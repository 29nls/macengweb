-- Migrasi untuk database D1 yang sudah berjalan.
-- Lokal : npx wrangler d1 execute maceng-db --local  --file=worker/migrations/0002_moderation_and_case_study.sql
-- Remote: npx wrangler d1 execute maceng-db --remote --file=worker/migrations/0002_moderation_and_case_study.sql

ALTER TABLE projects ADD COLUMN Problem TEXT DEFAULT '';
ALTER TABLE projects ADD COLUMN Role TEXT DEFAULT '';
ALTER TABLE projects ADD COLUMN Impact TEXT DEFAULT '';

-- Komentar lama default 'approved' agar tetap tampil; komentar baru menyisipkan 'pending' secara eksplisit.
ALTER TABLE comments ADD COLUMN status TEXT NOT NULL DEFAULT 'approved';
ALTER TABLE comments ADD COLUMN admin_reply TEXT DEFAULT '';
ALTER TABLE comments ADD COLUMN replied_at TEXT;

CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at INTEGER NOT NULL
);
