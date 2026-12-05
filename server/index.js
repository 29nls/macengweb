/* eslint-env node */
import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import Database from 'better-sqlite3'
import jwt from 'jsonwebtoken'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataDir = path.join(__dirname, 'data')
const upDir = path.join(__dirname, 'uploads')
fs.mkdirSync(dataDir, { recursive: true })
fs.mkdirSync(upDir, { recursive: true })

const db = new Database(path.join(dataDir, 'maceng.db'))
db.pragma('journal_mode = WAL')
db.exec(`
CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  Title TEXT, Description TEXT, Img TEXT, Link TEXT, Github TEXT,
  TechStack TEXT DEFAULT '[]', Features TEXT DEFAULT '[]',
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
  is_pinned INTEGER DEFAULT 0, created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL, role TEXT DEFAULT 'admin'
);
`)

// admin default: maceng@local.dev / maceng123 (ganti via POST /api/login pertama kali tidak bisa — ubah di DB)
import crypto from 'node:crypto'
const hash = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString('hex')
if (!db.prepare('SELECT 1 FROM users').get()) {
  const salt = crypto.randomBytes(16).toString('hex')
  db.prepare('INSERT INTO users (id, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(crypto.randomUUID(), 'maceng@local.dev', hash('maceng123', salt) + ':' + salt, 'admin')
}

const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me'
const app = new Hono()
app.use('*', cors())

const auth = async (c, next) => {
  const h = c.req.header('Authorization')
  if (!h?.startsWith('Bearer ')) return c.json({ error: 'Unauthorized' }, 401)
  try {
    const payload = jwt.verify(h.slice(7), JWT_SECRET)
    c.set('user', payload)
    await next()
  } catch { return c.json({ error: 'Unauthorized' }, 401) }
}

const pubProject = (r) => ({ ...r, TechStack: JSON.parse(r.TechStack || '[]'), Features: JSON.parse(r.Features || '[]'), is_published: !!r.is_published })

// ---------- auth ----------
app.post('/api/login', async (c) => {
  const { email, password } = await c.req.json()
  const u = db.prepare('SELECT * FROM users WHERE email = ?').get(email)
  if (!u) return c.json({ error: 'Invalid credentials' }, 401)
  const [h, salt] = u.password_hash.split(':')
  if (hash(password, salt) !== h) return c.json({ error: 'Invalid credentials' }, 401)
  const token = jwt.sign({ sub: u.id, email: u.email, role: u.role }, JWT_SECRET, { expiresIn: '7d' })
  return c.json({ token, user: { id: u.id, email: u.email, role: u.role } })
})

app.get('/api/me', auth, (c) => c.json({ user: c.get('user') }))

// ---------- projects ----------
app.get('/api/projects', (c) => {
  const rows = db.prepare('SELECT * FROM projects ORDER BY order_index ASC, id DESC').all()
  return c.json(rows.map(pubProject))
})
app.get('/api/projects/:id', (c) => {
  const r = db.prepare('SELECT * FROM projects WHERE id = ?').get(c.req.param('id'))
  return r ? c.json(pubProject(r)) : c.json({ error: 'Not found' }, 404)
})
const projectBody = (b) => ({
  Title: b.Title, Description: b.Description, Img: b.Img || '', Link: b.Link || '', Github: b.Github || '',
  TechStack: JSON.stringify(b.TechStack || []), Features: JSON.stringify(b.Features || []),
  is_published: b.is_published === false ? 0 : 1, order_index: Number(b.order_index) || 0,
})
app.post('/api/projects', auth, async (c) => {
  const p = projectBody(await c.req.json())
  const info = db.prepare(`INSERT INTO projects (Title, Description, Img, Link, Github, TechStack, Features, is_published, order_index)
    VALUES (@Title, @Description, @Img, @Link, @Github, @TechStack, @Features, @is_published, @order_index)`).run(p)
  return c.json(pubProject(db.prepare('SELECT * FROM projects WHERE id = ?').get(info.lastInsertRowid)), 201)
})
app.put('/api/projects/:id', auth, async (c) => {
  const p = projectBody(await c.req.json())
  db.prepare(`UPDATE projects SET Title=@Title, Description=@Description, Img=@Img, Link=@Link, Github=@Github,
    TechStack=@TechStack, Features=@Features, is_published=@is_published, order_index=@order_index WHERE id=${c.req.param('id')}`).run(p)
  return c.json(pubProject(db.prepare('SELECT * FROM projects WHERE id = ?').get(c.req.param('id'))))
})
app.patch('/api/projects/:id/publish', auth, async (c) => {
  const { is_published } = await c.req.json()
  db.prepare('UPDATE projects SET is_published = ? WHERE id = ?').run(is_published ? 1 : 0, c.req.param('id'))
  return c.json({ ok: true })
})
app.delete('/api/projects/:id', auth, (c) => {
  db.prepare('DELETE FROM projects WHERE id = ?').run(c.req.param('id'))
  return c.json({ ok: true })
})

// ---------- certificates ----------
app.get('/api/certificates', (c) => c.json(db.prepare('SELECT * FROM certificates ORDER BY created_at DESC, id DESC').all()))
app.post('/api/certificates', auth, async (c) => {
  const { Img } = await c.req.json()
  const info = db.prepare('INSERT INTO certificates (Img) VALUES (?)').run(Img || '')
  return c.json(db.prepare('SELECT * FROM certificates WHERE id = ?').get(info.lastInsertRowid), 201)
})
app.delete('/api/certificates/:id', auth, (c) => {
  db.prepare('DELETE FROM certificates WHERE id = ?').run(c.req.param('id'))
  return c.json({ ok: true })
})

// ---------- comments ----------
app.get('/api/comments', (c) => {
  const rows = db.prepare('SELECT * FROM comments ORDER BY is_pinned DESC, created_at DESC').all()
  return c.json(rows.map(r => ({ ...r, is_pinned: !!r.is_pinned })))
})
app.post('/api/comments', async (c) => {
  const b = await c.req.json()
  if (!b.content?.trim() || !b.user_name?.trim()) return c.json({ error: 'content & user_name required' }, 400)
  const id = crypto.randomUUID()
  db.prepare('INSERT INTO comments (id, content, user_name, profile_image, is_pinned) VALUES (?, ?, ?, ?, 0)')
    .run(id, b.content.trim(), b.user_name.trim(), b.profile_image || null)
  return c.json(db.prepare('SELECT * FROM comments WHERE id = ?').get(id), 201)
})
app.patch('/api/comments/:id/pin', auth, async (c) => {
  const { is_pinned } = await c.req.json()
  db.prepare('UPDATE comments SET is_pinned = ? WHERE id = ?').run(is_pinned ? 1 : 0, c.req.param('id'))
  return c.json({ ok: true })
})
app.delete('/api/comments/:id', auth, (c) => {
  db.prepare('DELETE FROM comments WHERE id = ?').run(c.req.param('id'))
  return c.json({ ok: true })
})

// ---------- counts ----------
app.get('/api/counts', (c) => c.json({
  projects: db.prepare('SELECT COUNT(*) n FROM projects WHERE is_published = 1').get().n,
  certificates: db.prepare('SELECT COUNT(*) n FROM certificates').get().n,
}))

// ---------- upload ----------
app.post('/api/upload', auth, async (c) => {
  const form = await c.req.parseBody()
  const f = form.file
  if (!f || !f.type.startsWith('image/')) return c.json({ error: 'image required' }, 400)
  if (f.size > 5 * 1024 * 1024) return c.json({ error: 'max 5MB' }, 400)
  const ext = (f.name.split('.').pop() || 'jpg').toLowerCase()
  const name = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`
  fs.writeFileSync(path.join(upDir, name), Buffer.from(await f.arrayBuffer()))
  return c.json({ url: `/uploads/${name}` })
})
app.use('/uploads/*', async (c) => {
  const p = path.join(upDir, c.req.path.replace('/uploads/', ''))
  if (!p.startsWith(upDir) || !fs.existsSync(p)) return c.text('Not found', 404)
  return c.body(fs.readFileSync(p))
})

// Produksi: sajikan hasil build Vite (dist/) dengan fallback SPA.
app.use('/*', serveStatic({ root: './dist' }))
app.get('*', serveStatic({ path: './dist/index.html' }))

const port = process.env.PORT || 3001
serve({ fetch: app.fetch, port }, () => console.log(`api on :${port}`))
