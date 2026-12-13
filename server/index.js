/* eslint-env node */
import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import Database from 'better-sqlite3'
import jwt from 'jsonwebtoken'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { toSlug } from '../src/utils/slug.js'
import { DEFAULT_SETTINGS, SITE_GROUPS, mergeSettings } from '../src/site/settings.js'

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
`)

// Auto-migrasi kolom baru untuk database SQLite lama tanpa reset.
const ensureColumns = (table, migrations) => {
  const cols = new Set(db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name))
  for (const [col, sql] of migrations) {
    if (!cols.has(col)) db.exec(sql)
  }
}

ensureColumns('projects', [
  ['Problem', "ALTER TABLE projects ADD COLUMN Problem TEXT DEFAULT ''"],
  ['Role', "ALTER TABLE projects ADD COLUMN Role TEXT DEFAULT ''"],
  ['Impact', "ALTER TABLE projects ADD COLUMN Impact TEXT DEFAULT ''"],
])

ensureColumns('comments', [
  ['status', "ALTER TABLE comments ADD COLUMN status TEXT NOT NULL DEFAULT 'approved'"],
  ['admin_reply', "ALTER TABLE comments ADD COLUMN admin_reply TEXT DEFAULT ''"],
  ['replied_at', 'ALTER TABLE comments ADD COLUMN replied_at TEXT'],
])

// admin default: maceng@local.dev / maceng123
const hash = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString('hex')
if (!db.prepare('SELECT 1 FROM users').get()) {
  const salt = crypto.randomBytes(16).toString('hex')
  db.prepare('INSERT INTO users (id, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(crypto.randomUUID(), 'maceng@local.dev', hash('maceng123', salt) + ':' + salt, 'admin')
}

const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me'
const VALID_COMMENT_STATUSES = new Set(['pending', 'approved', 'spam'])
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024
const MAX_THUMB_BYTES = 2 * 1024 * 1024

const app = new Hono()
app.use('*', cors())

const getClientIp = (c) =>
  c.req.header('CF-Connecting-IP') ||
  c.req.header('X-Forwarded-For')?.split(',')[0]?.trim() ||
  'local'

const checkRateLimit = (key, limit, windowSeconds) => {
  const now = Math.floor(Date.now() / 1000)
  const nextReset = now + windowSeconds
  const row = db
    .prepare(
      `INSERT INTO rate_limits (key, count, reset_at)
       VALUES (?, 1, ?)
       ON CONFLICT(key) DO UPDATE SET
         count = CASE WHEN rate_limits.reset_at <= ? THEN 1 ELSE rate_limits.count + 1 END,
         reset_at = CASE WHEN rate_limits.reset_at <= ? THEN ? ELSE rate_limits.reset_at END
       RETURNING count, reset_at`,
    )
    .get(key, nextReset, now, now, nextReset)
  return {
    allowed: (row?.count ?? 0) <= limit,
    retryAfter: Math.max(1, (row?.reset_at ?? nextReset) - now),
  }
}

const verifyTurnstile = async (token, ip) => {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) {
    if (process.env.ENVIRONMENT === 'production') return { ok: false, status: 503 }
    return { ok: true }
  }
  if (!token || typeof token !== 'string') return { ok: false, status: 400 }

  const form = new URLSearchParams()
  form.set('secret', secret)
  form.set('response', token)
  if (ip && ip !== 'local') form.set('remoteip', ip)

  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: form,
  })
  if (!res.ok) return { ok: false, status: 400 }
  const data = await res.json().catch(() => null)
  return data?.success === true ? { ok: true } : { ok: false, status: 400 }
}

const notifyDiscordComment = async (webhookUrl, comment) => {
  if (!webhookUrl) return
  const payload = {
    embeds: [
      {
        title: 'New Comment Pending Moderation',
        description: String(comment.content || '').slice(0, 300),
        color: 0x6366f1,
        fields: [
          { name: 'Author', value: comment.user_name || 'Anonymous', inline: true },
          { name: 'Created At', value: String(comment.created_at || ''), inline: true },
          { name: 'Moderate', value: 'https://maceng.my.id/dashboard/comments' },
        ],
      },
    ],
  }
  await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

const auth = async (c, next) => {
  const h = c.req.header('Authorization')
  if (!h?.startsWith('Bearer ')) return c.json({ error: 'Unauthorized' }, 401)
  try {
    const payload = jwt.verify(h.slice(7), JWT_SECRET)
    c.set('user', payload)
    await next()
  } catch {
    return c.json({ error: 'Unauthorized' }, 401)
  }
}

const pubProject = (r) => ({
  ...r,
  TechStack: JSON.parse(r.TechStack || '[]'),
  Features: JSON.parse(r.Features || '[]'),
  Problem: r.Problem || '',
  Role: r.Role || '',
  Impact: r.Impact || '',
  is_published: !!r.is_published,
})

const pubComment = (r) => ({
  ...r,
  is_pinned: !!r.is_pinned,
  admin_reply: r.admin_reply || '',
})

const str = (v) => (typeof v === 'string' ? v.trim() : '')

const projectBody = (b) => ({
  Title: str(b.Title),
  Description: str(b.Description),
  Img: str(b.Img),
  Link: str(b.Link),
  Github: str(b.Github),
  TechStack: JSON.stringify(Array.isArray(b.TechStack) ? b.TechStack : []),
  Features: JSON.stringify(Array.isArray(b.Features) ? b.Features : []),
  Problem: str(b.Problem),
  Role: str(b.Role),
  Impact: str(b.Impact),
  is_published: b.is_published === false ? 0 : 1,
  order_index: Number(b.order_index) || 0,
})

const escapeXml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

// ---------- health ----------
app.get('/api/health', (c) => {
  try {
    db.prepare('SELECT 1').get()
    const projects = db.prepare('SELECT COUNT(*) n FROM projects WHERE is_published = 1').get().n
    const certificates = db.prepare('SELECT COUNT(*) n FROM certificates').get().n
    return c.json({ ok: true, db: 'ok', projects, certificates })
  } catch {
    return c.json({ ok: false, error: 'db_unavailable' }, 503)
  }
})

// ---------- auth ----------
app.post('/api/login', async (c) => {
  const ip = getClientIp(c)
  const rl = checkRateLimit(`login:${ip}`, 10, 900)
  if (!rl.allowed) {
    c.header('Retry-After', String(rl.retryAfter))
    return c.json({ error: 'Too many requests. Try again later.' }, 429)
  }

  const body = await c.req.json().catch(() => ({}))
  const ts = await verifyTurnstile(body.turnstileToken, ip)
  if (!ts.ok) {
    return c.json(
      { error: ts.status === 503 ? 'Verification service unavailable' : 'Verification failed' },
      ts.status,
    )
  }

  const { email, password } = body
  if (!email || !password) return c.json({ error: 'Invalid credentials' }, 401)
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
  const rows = db.prepare('SELECT * FROM projects WHERE is_published = 1 ORDER BY order_index ASC, id DESC').all()
  return c.json(rows.map(pubProject))
})

app.get('/api/projects/:id', (c) => {
  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Not found' }, 404)
  const r = db.prepare('SELECT * FROM projects WHERE id = ? AND is_published = 1').get(id)
  return r ? c.json(pubProject(r)) : c.json({ error: 'Not found' }, 404)
})

app.get('/api/admin/projects', auth, (c) => {
  const rows = db.prepare('SELECT * FROM projects ORDER BY order_index ASC, id DESC').all()
  return c.json(rows.map(pubProject))
})

app.get('/api/admin/projects/:id', auth, (c) => {
  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Not found' }, 404)
  const r = db.prepare('SELECT * FROM projects WHERE id = ?').get(id)
  return r ? c.json(pubProject(r)) : c.json({ error: 'Not found' }, 404)
})

app.post('/api/projects', auth, async (c) => {
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return c.json({ error: 'Invalid JSON' }, 400)
  }
  const p = projectBody(body)
  const info = db.prepare(`INSERT INTO projects (Title, Description, Img, Link, Github, TechStack, Features, Problem, Role, Impact, is_published, order_index)
    VALUES (@Title, @Description, @Img, @Link, @Github, @TechStack, @Features, @Problem, @Role, @Impact, @is_published, @order_index)`).run(p)
  return c.json(pubProject(db.prepare('SELECT * FROM projects WHERE id = ?').get(info.lastInsertRowid)), 201)
})

app.put('/api/projects/:id', auth, async (c) => {
  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Not found' }, 404)
  const existing = db.prepare('SELECT id FROM projects WHERE id = ?').get(id)
  if (!existing) return c.json({ error: 'Not found' }, 404)
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return c.json({ error: 'Invalid JSON' }, 400)
  }
  const p = projectBody(body)
  db.prepare(`UPDATE projects SET Title=@Title, Description=@Description, Img=@Img, Link=@Link, Github=@Github,
    TechStack=@TechStack, Features=@Features, Problem=@Problem, Role=@Role, Impact=@Impact,
    is_published=@is_published, order_index=@order_index WHERE id=@id`).run({ ...p, id })
  return c.json(pubProject(db.prepare('SELECT * FROM projects WHERE id = ?').get(id)))
})

app.patch('/api/projects/:id/publish', auth, async (c) => {
  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Not found' }, 404)
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return c.json({ error: 'Invalid JSON' }, 400)
  }
  const { is_published } = body
  db.prepare('UPDATE projects SET is_published = ? WHERE id = ?').run(is_published ? 1 : 0, id)
  return c.json({ ok: true })
})

app.delete('/api/projects/:id', auth, (c) => {
  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Not found' }, 404)
  db.prepare('DELETE FROM projects WHERE id = ?').run(id)
  return c.json({ ok: true })
})

// ---------- certificates ----------
app.get('/api/certificates', (c) => c.json(db.prepare('SELECT * FROM certificates ORDER BY created_at DESC, id DESC').all()))
app.post('/api/certificates', auth, async (c) => {
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return c.json({ error: 'Invalid JSON' }, 400)
  }
  const { Img } = body
  const info = db.prepare('INSERT INTO certificates (Img) VALUES (?)').run(Img || '')
  return c.json(db.prepare('SELECT * FROM certificates WHERE id = ?').get(info.lastInsertRowid), 201)
})
app.delete('/api/certificates/:id', auth, (c) => {
  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Not found' }, 404)
  db.prepare('DELETE FROM certificates WHERE id = ?').run(id)
  return c.json({ ok: true })
})

// ---------- comments ----------
app.get('/api/comments', (c) => {
  const rows = db.prepare("SELECT * FROM comments WHERE status = 'approved' ORDER BY is_pinned DESC, created_at DESC").all()
  return c.json(rows.map(pubComment))
})

app.get('/api/admin/comments', auth, (c) => {
  const rows = db.prepare(`SELECT * FROM comments
    ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,
             is_pinned DESC, created_at DESC`).all()
  return c.json(rows.map(pubComment))
})

app.post('/api/comments', async (c) => {
  const ip = getClientIp(c)
  const rl = checkRateLimit(`comment:${ip}`, 5, 600)
  if (!rl.allowed) {
    c.header('Retry-After', String(rl.retryAfter))
    return c.json({ error: 'Too many requests. Try again later.' }, 429)
  }

  const b = await c.req.json().catch(() => ({}))
  if (typeof b.website === 'string' && b.website.trim().length > 0) {
    return c.json({ error: 'Invalid submission' }, 400)
  }

  const ts = await verifyTurnstile(b.turnstileToken, ip)
  if (!ts.ok) {
    return c.json(
      { error: ts.status === 503 ? 'Verification service unavailable' : 'Verification failed' },
      ts.status,
    )
  }

  const userName = str(b.user_name)
  const content = str(b.content)
  if (!userName || !content) return c.json({ error: 'content & user_name required' }, 400)
  if (userName.length > 30) return c.json({ error: 'Name must be 30 characters or less' }, 400)
  if (content.length > 500) return c.json({ error: 'Comment must be 500 characters or less' }, 400)

  const id = crypto.randomUUID()
  db.prepare("INSERT INTO comments (id, content, user_name, profile_image, is_pinned, status) VALUES (?, ?, ?, NULL, 0, 'pending')")
    .run(id, content, userName)
  const row = db.prepare('SELECT * FROM comments WHERE id = ?').get(id)

  if (process.env.DISCORD_WEBHOOK_URL) {
    notifyDiscordComment(process.env.DISCORD_WEBHOOK_URL, row).catch(console.error)
  }

  return c.json({ ...pubComment(row), pending: true }, 201)
})

app.patch('/api/comments/:id/moderate', auth, async (c) => {
  const id = c.req.param('id')
  const existing = db.prepare('SELECT * FROM comments WHERE id = ?').get(id)
  if (!existing) return c.json({ error: 'Not found' }, 404)

  const body = await c.req.json().catch(() => ({}))
  const nextStatus = body.status !== undefined ? body.status : existing.status
  if (!VALID_COMMENT_STATUSES.has(nextStatus)) {
    return c.json({ error: 'Invalid status' }, 400)
  }

  let nextReply = existing.admin_reply || ''
  let nextRepliedAt = existing.replied_at || null
  if (body.admin_reply !== undefined) {
    if (typeof body.admin_reply !== 'string') return c.json({ error: 'Invalid admin_reply' }, 400)
    const trimmed = body.admin_reply.trim()
    if (trimmed.length > 500) return c.json({ error: 'Reply must be 500 characters or less' }, 400)
    if (!trimmed) {
      nextReply = ''
      nextRepliedAt = null
    } else if (trimmed !== (existing.admin_reply || '')) {
      nextReply = trimmed
      nextRepliedAt = new Date().toISOString()
    } else {
      nextReply = trimmed
    }
  }

  db.prepare('UPDATE comments SET status = ?, admin_reply = ?, replied_at = ? WHERE id = ?')
    .run(nextStatus, nextReply, nextRepliedAt, id)

  return c.json(pubComment(db.prepare('SELECT * FROM comments WHERE id = ?').get(id)))
})

app.patch('/api/comments/:id/pin', auth, async (c) => {
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return c.json({ error: 'Invalid JSON' }, 400)
  }
  const { is_pinned } = body
  db.prepare('UPDATE comments SET is_pinned = ? WHERE id = ?').run(is_pinned ? 1 : 0, c.req.param('id'))
  return c.json({ ok: true })
})

app.delete('/api/comments/:id', auth, (c) => {
  db.prepare('DELETE FROM comments WHERE id = ?').run(c.req.param('id'))
  return c.json({ ok: true })
})

// ---------- contact form ----------
// Cermin route Worker: Turnstile dan rate limit ditegakkan sebelum relay.
app.post('/api/contact', async (c) => {
  const ip = getClientIp(c)
  const rl = checkRateLimit(`contact:${ip}`, 3, 600)
  if (!rl.allowed) {
    c.header('Retry-After', String(rl.retryAfter))
    return c.json({ error: 'Too many requests. Try again later.' }, 429)
  }

  const b = await c.req.json().catch(() => ({}))
  if (typeof b.website === 'string' && b.website.trim().length > 0) {
    return c.json({ error: 'Invalid submission' }, 400)
  }

  const ts = await verifyTurnstile(b.turnstileToken, ip)
  if (!ts.ok) {
    return c.json(
      { error: ts.status === 503 ? 'Verification service unavailable' : 'Verification failed' },
      ts.status,
    )
  }

  const name = str(b.name)
  const email = str(b.email)
  const message = str(b.message)
  if (!name || !email || !message) return c.json({ error: 'name, email & message required' }, 400)
  if (name.length > 80) return c.json({ error: 'Name must be 80 characters or less' }, 400)
  if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return c.json({ error: 'Invalid email' }, 400)
  }
  if (message.length > 2000) return c.json({ error: 'Message must be 2000 characters or less' }, 400)

  const to = str(readSettings().connect?.contactEmail)

  let emailed = false
  if (to) {
    const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(to)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://maceng.my.id',
        Referer: 'https://maceng.my.id/',
      },
      body: JSON.stringify({
        name,
        email,
        message,
        _subject: 'Pesan Baru dari Website Portfolio',
        _template: 'table',
      }),
    }).catch(() => null)
    const data = await res?.json().catch(() => null)
    emailed = Boolean(res?.ok) && data?.success !== 'false' && data?.success !== false
  }

  if (!emailed && process.env.DISCORD_WEBHOOK_URL) {
    const hook = await fetch(process.env.DISCORD_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        embeds: [
          {
            title: 'Pesan Baru dari Form Kontak',
            color: 0xf65893,
            fields: [
              { name: 'Nama', value: name.slice(0, 100), inline: true },
              { name: 'Email', value: email.slice(0, 120), inline: true },
              { name: 'Pesan', value: message.slice(0, 1000) },
            ],
          },
        ],
      }),
    }).catch(() => null)
    if (hook?.ok) return c.json({ ok: true, channel: 'discord' })
  }

  if (!emailed) return c.json({ error: 'Message could not be delivered' }, 502)
  return c.json({ ok: true, channel: 'email' })
})

// ---------- counts ----------
app.get('/api/counts', (c) => c.json({
  projects: db.prepare('SELECT COUNT(*) n FROM projects WHERE is_published = 1').get().n,
  certificates: db.prepare('SELECT COUNT(*) n FROM certificates').get().n,
}))

// ---------- site settings ----------
const MAX_SETTINGS_BYTES = 20_000

const readSettings = () => {
  const rows = db.prepare('SELECT key, value FROM site_settings').all()
  const stored = {}
  for (const row of rows) {
    try {
      stored[row.key] = JSON.parse(row.value)
    } catch {
      // Baris rusak dilewati; nilai bawaan tetap dipakai untuk grup itu.
    }
  }
  return mergeSettings(stored)
}

app.get('/api/settings', (c) => c.json(readSettings()))

app.put('/api/admin/settings/:group', auth, async (c) => {
  const group = c.req.param('group')
  if (!SITE_GROUPS.includes(group)) return c.json({ error: 'Not found' }, 404)

  const body = await c.req.json().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return c.json({ error: 'Invalid settings' }, 400)
  }

  const value = JSON.stringify(body)
  if (value.length > MAX_SETTINGS_BYTES) return c.json({ error: 'Settings too large' }, 413)

  db.prepare(
    `INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
  ).run(group, value)

  return c.json({ [group]: mergeSettings({ [group]: body })[group] })
})

app.delete('/api/admin/settings/:group', auth, (c) => {
  const group = c.req.param('group')
  if (!SITE_GROUPS.includes(group)) return c.json({ error: 'Not found' }, 404)

  db.prepare('DELETE FROM site_settings WHERE key = ?').run(group)
  return c.json({ [group]: DEFAULT_SETTINGS[group] })
})

// ---------- upload ----------
app.post('/api/upload', auth, async (c) => {
  const form = await c.req.parseBody().catch(() => null)
  const f = form?.file
  if (!f || !f.type?.startsWith('image/')) return c.json({ error: 'image required' }, 400)
  if (f.size > MAX_UPLOAD_BYTES) return c.json({ error: 'max 5MB' }, 400)
  const ext = (f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg'
  const stem = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`
  const name = `${stem}.${ext}`
  fs.writeFileSync(path.join(upDir, name), Buffer.from(await f.arrayBuffer()))

  const thumb = form.thumb
  if (
    ext === 'webp' &&
    thumb &&
    typeof thumb === 'object' &&
    thumb.type === 'image/webp' &&
    thumb.size > 0 &&
    thumb.size <= MAX_THUMB_BYTES
  ) {
    fs.writeFileSync(path.join(upDir, `${stem}-640w.webp`), Buffer.from(await thumb.arrayBuffer()))
  }

  return c.json({ url: `/uploads/${name}` })
})

app.get('/uploads/:name', (c) => {
  const name = c.req.param('name')
  if (!/^[A-Za-z0-9._-]+$/.test(name)) return c.text('Not found', 404)

  let target = path.join(upDir, name)
  if (c.req.query('w') === '640' && name.endsWith('.webp')) {
    const thumbPath = path.join(upDir, `${name.slice(0, -5)}-640w.webp`)
    if (thumbPath.startsWith(upDir) && fs.existsSync(thumbPath)) {
      target = thumbPath
    }
  }
  if (!target.startsWith(upDir) || !fs.existsSync(target)) return c.text('Not found', 404)

  const ext = path.extname(target).toLowerCase()
  const contentType =
    ext === '.webp' ? 'image/webp' : ext === '.png' ? 'image/png' : ext === '.svg' ? 'image/svg+xml' : 'image/jpeg'

  return new Response(fs.readFileSync(target), {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
})

// ---------- dynamic sitemap ----------
app.get('/sitemap.xml', (c) => {
  const rows = db.prepare('SELECT Title, created_at FROM projects WHERE is_published = 1 ORDER BY order_index ASC, id DESC').all()
  const entries = [
    { loc: 'https://maceng.my.id/', priority: '1.0' },
    { loc: 'https://maceng.my.id/cv', priority: '0.8' },
  ]
  for (const row of rows) {
    const slug = toSlug(row.Title)
    if (!slug) continue
    entries.push({
      loc: `https://maceng.my.id/project/${slug}`,
      lastmod: row.created_at ? String(row.created_at).slice(0, 10) : undefined,
      priority: '0.7',
    })
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries
    .map(
      (entry) =>
        `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>${
          entry.lastmod ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ''
        }\n    <priority>${entry.priority}</priority>\n  </url>`,
    )
    .join('\n')}\n</urlset>`
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  })
})

// ---------- project meta (parity with Worker /project/:slug) ----------
// Worker memakai HTMLRewriter; Node tidak punya itu, jadi head dist/index.html
// di-rewrite dengan penggantian string untuk tag yang sama.
const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const setAttr = (html, pattern, value) => html.replace(pattern, `$1${esc(value)}$2`)

const projectHtml = ({ title, description, canonical, image, ldJson }) => {
  let html = fs.readFileSync(path.join(__dirname, '../dist/index.html'), 'utf8')
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
  html = setAttr(html, /(<meta name="description" content=")[^"]*(")/, description)
  html = setAttr(html, /(<link rel="canonical" href=")[^"]*(")/, canonical)
  html = setAttr(html, /(<meta property="og:title" content=")[^"]*(")/, title)
  html = setAttr(html, /(<meta property="og:description" content=")[^"]*(")/, description)
  html = setAttr(html, /(<meta property="og:url" content=")[^"]*(")/, canonical)
  html = setAttr(html, /(<meta property="og:image" content=")[^"]*(")/, image)
  html = setAttr(html, /(<meta name="twitter:url" content=")[^"]*(")/, canonical)
  html = setAttr(html, /(<meta name="twitter:title" content=")[^"]*(")/, title)
  html = setAttr(html, /(<meta name="twitter:description" content=")[^"]*(")/, description)
  html = setAttr(html, /(<meta name="twitter:image" content=")[^"]*(")/, image)
  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">${ldJson.replace(/<\//g, '<\\/')}</script>`,
  )
  return html
}

app.get('/project/:slug', (c) => {
  const slug = c.req.param('slug')
  const rows = db
    .prepare('SELECT * FROM projects WHERE is_published = 1 ORDER BY order_index ASC, id DESC')
    .all()
  const project = rows.find((row) => toSlug(row.Title) === slug)
  if (!project) {
    return c.html(fs.readFileSync(path.join(__dirname, '../dist/index.html'), 'utf8'), 404)
  }

  const canonical = `https://maceng.my.id/project/${slug}`
  const title = `${project.Title} | Maceng`
  const description = (
    project.Description || `Project ${project.Title} oleh Maceng, Front-End Web Developer.`
  ).slice(0, 155)
  const image = project.Img
    ? project.Img.startsWith('http')
      ? project.Img
      : `https://maceng.my.id${project.Img.startsWith('/') ? '' : '/'}${project.Img}`
    : 'https://maceng.my.id/Meta.jpg'
  let techStack = []
  try {
    techStack = JSON.parse(project.TechStack || '[]')
  } catch {
    techStack = []
  }
  const ldJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.Title,
    description: project.Description || '',
    url: canonical,
    image,
    keywords: techStack,
    author: { '@type': 'Person', name: 'Maceng', url: 'https://maceng.my.id' },
  })

  return c.html(projectHtml({ title, description, canonical, image, ldJson }))
})

// /cv punya meta sendiri; cermin route Worker.
app.get('/cv', (c) => {
  const site = readSettings().brand?.siteName || 'Maceng'
  const canonical = 'https://maceng.my.id/cv'
  const title = `CV | ${site}, Front-End Web Developer`
  const description = `Curriculum Vitae ${site}, Front-End Web Developer dan mahasiswa Teknik Informatika.`
  let html = fs.readFileSync(path.join(__dirname, '../dist/index.html'), 'utf8')
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
  html = setAttr(html, /(<meta name="description" content=")[^"]*(")/, description)
  html = setAttr(html, /(<link rel="canonical" href=")[^"]*(")/, canonical)
  html = setAttr(html, /(<meta property="og:title" content=")[^"]*(")/, title)
  html = setAttr(html, /(<meta property="og:description" content=")[^"]*(")/, description)
  html = setAttr(html, /(<meta property="og:url" content=")[^"]*(")/, canonical)
  html = setAttr(html, /(<meta name="twitter:url" content=")[^"]*(")/, canonical)
  html = setAttr(html, /(<meta name="twitter:title" content=")[^"]*(")/, title)
  html = setAttr(html, /(<meta name="twitter:description" content=")[^"]*(")/, description)
  return c.html(html)
})

// Rute /api/* yang tidak dikenal tetap JSON 404 seperti Worker, bukan SPA.
app.all('/api/*', (c) => c.json({ error: 'Not found' }, 404))

// Produksi: sajikan hasil build Vite (dist/) dengan fallback SPA.
app.use('/*', serveStatic({ root: './dist' }))
// Rute halaman SPA tidak punya ekstensi file; aset yang hilang tetap 404.
app.get('*', (c, next) => {
  if (/\.[a-z0-9]+$/i.test(c.req.path)) return next()
  return serveStatic({ path: './dist/index.html' })(c, next)
})

const port = process.env.PORT || 3001
serve({ fetch: app.fetch, port }, () => console.log(`api on :${port}`))
