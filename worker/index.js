/* eslint-env worker */
/* global HTMLRewriter */
// Cloudflare Workers entry: API (Hono) + D1 + R2 + static assets.
// Versi Node dari API yang sama ada di server/index.js (untuk dev lokal).
import { Hono } from 'hono'
import { sign, verify } from 'hono/jwt'
import { toSlug } from '../src/utils/slug.js'
import { DEFAULT_SETTINGS, SITE_GROUPS, mergeSettings } from '../src/site/settings.js'

const app = new Hono()

// www -> apex, 301, path dan query tetap dipertahankan.
app.use('*', async (c, next) => {
  const url = new URL(c.req.url)
  if (url.hostname === 'www.maceng.my.id') {
    url.protocol = 'https:'
    url.hostname = 'maceng.my.id'
    url.port = ''
    return c.redirect(url.toString(), 301)
  }
  await next()
})

const DEFAULT_PBKDF2_ITERATIONS = 100_000
// Runtime Workers menolak PBKDF2 di atas 100.000 iterasi.
const MAX_PBKDF2_ITERATIONS = 100_000
const MIN_PBKDF2_ITERATIONS = 1_000
const TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024
const MAX_THUMB_BYTES = 2 * 1024 * 1024
const DEFAULT_ADMIN_EMAIL = 'maceng@local.dev'
const DEFAULT_ADMIN_PASSWORD = 'maceng123'
const VALID_COMMENT_STATUSES = new Set(['pending', 'approved', 'spam'])

const encoder = new TextEncoder()

const toHex = (buffer) =>
  [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('')

const fromHex = (hex) =>
  new Uint8Array((hex.match(/.{2}/g) || []).map((byte) => parseInt(byte, 16)))

// Perbandingan konstan-waktu supaya hash tidak bocor lewat timing.
const safeEqual = (a, b) => {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

const iterationCount = (env) => {
  const value = Number(env.PBKDF2_ITERATIONS)
  if (!Number.isFinite(value)) return DEFAULT_PBKDF2_ITERATIONS
  return Math.min(MAX_PBKDF2_ITERATIONS, Math.max(MIN_PBKDF2_ITERATIONS, Math.floor(value)))
}

// Format: pbkdf2_sha256$<iterations>$<saltHex>$<hashHex>
// Iterasi disimpan di dalam hash supaya bisa dinaikkan/diturunkan tanpa reset user.
const hashPassword = async (password, iterations, saltHex) => {
  const salt = saltHex ? fromHex(saltHex) : crypto.getRandomValues(new Uint8Array(16))
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    key,
    256,
  )
  return `pbkdf2_sha256$${iterations}$${toHex(salt)}$${toHex(bits)}`
}

const verifyPassword = async (password, stored) => {
  const [algorithm, iterations, salt, hash] = String(stored || '').split('$')
  if (algorithm !== 'pbkdf2_sha256' || !salt || !hash) return false
  const rounds = Number(iterations)
  if (
    !Number.isInteger(rounds) ||
    rounds < MIN_PBKDF2_ITERATIONS ||
    rounds > MAX_PBKDF2_ITERATIONS
  ) {
    return false
  }
  const candidate = await hashPassword(password, rounds, salt)
  return safeEqual(candidate.split('$')[3], hash)
}

const jwtSecret = (c) => {
  if (!c.env.JWT_SECRET) throw new Error('JWT_SECRET belum diset')
  return c.env.JWT_SECRET
}

const getClientIp = (c) =>
  c.req.header('CF-Connecting-IP') ||
  c.req.header('X-Forwarded-For')?.split(',')[0]?.trim() ||
  'local'

const checkRateLimit = async (db, key, limit, windowSeconds) => {
  const now = Math.floor(Date.now() / 1000)
  const nextReset = now + windowSeconds
  const row = await db
    .prepare(
      `INSERT INTO rate_limits (key, count, reset_at)
       VALUES (?, 1, ?)
       ON CONFLICT(key) DO UPDATE SET
         count = CASE WHEN rate_limits.reset_at <= ? THEN 1 ELSE rate_limits.count + 1 END,
         reset_at = CASE WHEN rate_limits.reset_at <= ? THEN ? ELSE rate_limits.reset_at END
       RETURNING count, reset_at`,
    )
    .bind(key, nextReset, now, now, nextReset)
    .first()

  const allowed = (row?.count ?? 0) <= limit
  const retryAfter = Math.max(1, (row?.reset_at ?? nextReset) - now)
  return { allowed, retryAfter }
}

const verifyTurnstile = async (token, ip, env) => {
  if (!env.TURNSTILE_SECRET_KEY) {
    if (env.ENVIRONMENT === 'production') return { ok: false, status: 503 }
    return { ok: true }
  }
  if (!token || typeof token !== 'string') return { ok: false, status: 400 }

  const form = new URLSearchParams()
  form.set('secret', env.TURNSTILE_SECRET_KEY)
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
  const excerpt = String(comment.content || '').slice(0, 300)
  const payload = {
    embeds: [
      {
        title: 'New Comment Pending Moderation',
        description: excerpt,
        color: 0x6366f1,
        fields: [
          { name: 'Author', value: comment.user_name || 'Anonymous', inline: true },
          { name: 'Created At', value: String(comment.created_at || ''), inline: true },
          { name: 'Moderate', value: 'https://maceng.my.id/dashboard/comments' },
        ],
      },
    ],
  }
  const res = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    throw new Error(`Discord webhook failed with status ${res.status}`)
  }
}

// Seed admin default sekali saja, sama seperti perilaku server Node.
const ensureDefaultAdmin = async (env) => {
  const row = await env.DB.prepare('SELECT COUNT(*) AS n FROM users').first()
  if (row && row.n > 0) return
  const passwordHash = await hashPassword(DEFAULT_ADMIN_PASSWORD, iterationCount(env))
  await env.DB.prepare(
    'INSERT OR IGNORE INTO users (id, email, password_hash, role) VALUES (?, ?, ?, ?)',
  )
    .bind(crypto.randomUUID(), DEFAULT_ADMIN_EMAIL, passwordHash, 'admin')
    .run()
}

const auth = async (c, next) => {
  const header = c.req.header('Authorization')
  if (!header?.startsWith('Bearer ')) return c.json({ error: 'Unauthorized' }, 401)
  try {
    const payload = await verify(header.slice(7), jwtSecret(c), 'HS256')
    c.set('user', payload)
    await next()
  } catch {
    return c.json({ error: 'Unauthorized' }, 401)
  }
}

const pubProject = (row) => ({
  ...row,
  TechStack: JSON.parse(row.TechStack || '[]'),
  Features: JSON.parse(row.Features || '[]'),
  Problem: row.Problem || '',
  Role: row.Role || '',
  Impact: row.Impact || '',
  is_published: !!row.is_published,
})

const pubComment = (row) => ({
  ...row,
  is_pinned: !!row.is_pinned,
  admin_reply: row.admin_reply || '',
})

const str = (value) => (typeof value === 'string' ? value.trim() : '')

const projectBody = (body) => ({
  Title: str(body.Title),
  Description: str(body.Description),
  Img: str(body.Img),
  Link: str(body.Link),
  Github: str(body.Github),
  TechStack: JSON.stringify(Array.isArray(body.TechStack) ? body.TechStack : []),
  Features: JSON.stringify(Array.isArray(body.Features) ? body.Features : []),
  Problem: str(body.Problem),
  Role: str(body.Role),
  Impact: str(body.Impact),
  is_published: body.is_published === false ? 0 : 1,
  order_index: Number(body.order_index) || 0,
})

// ---------- site settings ----------
const readSettings = async (db) => {
  const { results } = await db.prepare('SELECT key, value FROM site_settings').all()
  const stored = {}
  for (const row of results) {
    try {
      stored[row.key] = JSON.parse(row.value)
    } catch {
      // Baris rusak dilewati; nilai bawaan tetap dipakai untuk grup itu.
    }
  }
  return mergeSettings(stored)
}

const MAX_SETTINGS_BYTES = 20_000

const escapeXml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

// ---------- health ----------
app.get('/api/health', async (c) => {
  try {
    await c.env.DB.prepare('SELECT 1').first()
    const [projects, certificates] = await Promise.all([
      c.env.DB.prepare('SELECT COUNT(*) AS n FROM projects WHERE is_published = 1').first(),
      c.env.DB.prepare('SELECT COUNT(*) AS n FROM certificates').first(),
    ])
    return c.json({
      ok: true,
      db: 'ok',
      projects: projects?.n ?? 0,
      certificates: certificates?.n ?? 0,
    })
  } catch {
    return c.json({ ok: false, error: 'db_unavailable' }, 503)
  }
})

// ---------- auth ----------
app.post('/api/login', async (c) => {
  const ip = getClientIp(c)
  const rl = await checkRateLimit(c.env.DB, `login:${ip}`, 10, 900)
  if (!rl.allowed) {
    c.header('Retry-After', String(rl.retryAfter))
    return c.json({ error: 'Too many requests. Try again later.' }, 429)
  }

  const body = await c.req.json().catch(() => ({}))
  const ts = await verifyTurnstile(body.turnstileToken, ip, c.env)
  if (!ts.ok) {
    return c.json(
      { error: ts.status === 503 ? 'Verification service unavailable' : 'Verification failed' },
      ts.status,
    )
  }

  const { email, password } = body
  if (!email || !password) return c.json({ error: 'Invalid credentials' }, 401)

  await ensureDefaultAdmin(c.env)

  const user = await c.env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first()
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return c.json({ error: 'Invalid credentials' }, 401)
  }

  const now = Math.floor(Date.now() / 1000)
  const token = await sign(
    { sub: user.id, email: user.email, role: user.role, iat: now, exp: now + TOKEN_TTL_SECONDS },
    jwtSecret(c),
    'HS256',
  )
  return c.json({ token, user: { id: user.id, email: user.email, role: user.role } })
})

app.get('/api/me', auth, (c) => c.json({ user: c.get('user') }))

// ---------- projects ----------
app.get('/api/projects', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM projects WHERE is_published = 1 ORDER BY order_index ASC, id DESC',
  ).all()
  return c.json(results.map(pubProject))
})

app.get('/api/projects/:id', async (c) => {
  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Not found' }, 404)
  const row = await c.env.DB.prepare('SELECT * FROM projects WHERE id = ? AND is_published = 1')
    .bind(id)
    .first()
  return row ? c.json(pubProject(row)) : c.json({ error: 'Not found' }, 404)
})

app.get('/api/admin/projects', auth, async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM projects ORDER BY order_index ASC, id DESC',
  ).all()
  return c.json(results.map(pubProject))
})

app.get('/api/admin/projects/:id', auth, async (c) => {
  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Not found' }, 404)
  const row = await c.env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(id).first()
  return row ? c.json(pubProject(row)) : c.json({ error: 'Not found' }, 404)
})

app.post('/api/projects', auth, async (c) => {
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return c.json({ error: 'Invalid JSON' }, 400)
  }
  const project = projectBody(body)
  const info = await c.env.DB.prepare(
    `INSERT INTO projects (Title, Description, Img, Link, Github, TechStack, Features, Problem, Role, Impact, is_published, order_index)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      project.Title,
      project.Description,
      project.Img,
      project.Link,
      project.Github,
      project.TechStack,
      project.Features,
      project.Problem,
      project.Role,
      project.Impact,
      project.is_published,
      project.order_index,
    )
    .run()
  const row = await c.env.DB.prepare('SELECT * FROM projects WHERE id = ?')
    .bind(info.meta.last_row_id)
    .first()
  return c.json(pubProject(row), 201)
})

app.put('/api/projects/:id', auth, async (c) => {
  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Not found' }, 404)
  const existing = await c.env.DB.prepare('SELECT id FROM projects WHERE id = ?').bind(id).first()
  if (!existing) return c.json({ error: 'Not found' }, 404)
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return c.json({ error: 'Invalid JSON' }, 400)
  }
  const project = projectBody(body)
  await c.env.DB.prepare(
    `UPDATE projects SET Title = ?, Description = ?, Img = ?, Link = ?, Github = ?,
       TechStack = ?, Features = ?, Problem = ?, Role = ?, Impact = ?,
       is_published = ?, order_index = ? WHERE id = ?`,
  )
    .bind(
      project.Title,
      project.Description,
      project.Img,
      project.Link,
      project.Github,
      project.TechStack,
      project.Features,
      project.Problem,
      project.Role,
      project.Impact,
      project.is_published,
      project.order_index,
      id,
    )
    .run()
  const row = await c.env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(id).first()
  return c.json(pubProject(row))
})

app.patch('/api/projects/:id/publish', auth, async (c) => {
  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Not found' }, 404)
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return c.json({ error: 'Invalid JSON' }, 400)
  }
  const { is_published } = body
  await c.env.DB.prepare('UPDATE projects SET is_published = ? WHERE id = ?')
    .bind(is_published ? 1 : 0, id)
    .run()
  return c.json({ ok: true })
})

app.delete('/api/projects/:id', auth, async (c) => {
  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Not found' }, 404)
  await c.env.DB.prepare('DELETE FROM projects WHERE id = ?').bind(id).run()
  return c.json({ ok: true })
})

// ---------- certificates ----------
app.get('/api/certificates', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM certificates ORDER BY created_at DESC, id DESC',
  ).all()
  return c.json(results)
})

app.post('/api/certificates', auth, async (c) => {
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return c.json({ error: 'Invalid JSON' }, 400)
  }
  const { Img } = body
  const info = await c.env.DB.prepare('INSERT INTO certificates (Img) VALUES (?)')
    .bind(Img || '')
    .run()
  const row = await c.env.DB.prepare('SELECT * FROM certificates WHERE id = ?')
    .bind(info.meta.last_row_id)
    .first()
  return c.json(row, 201)
})

app.delete('/api/certificates/:id', auth, async (c) => {
  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'Not found' }, 404)
  await c.env.DB.prepare('DELETE FROM certificates WHERE id = ?').bind(id).run()
  return c.json({ ok: true })
})

// ---------- comments ----------
app.get('/api/comments', async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM comments WHERE status = 'approved' ORDER BY is_pinned DESC, created_at DESC",
  ).all()
  return c.json(results.map(pubComment))
})

app.get('/api/admin/comments', auth, async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT * FROM comments
     ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,
              is_pinned DESC, created_at DESC`,
  ).all()
  return c.json(results.map(pubComment))
})

app.post('/api/comments', async (c) => {
  const ip = getClientIp(c)
  const rl = await checkRateLimit(c.env.DB, `comment:${ip}`, 5, 600)
  if (!rl.allowed) {
    c.header('Retry-After', String(rl.retryAfter))
    return c.json({ error: 'Too many requests. Try again later.' }, 429)
  }

  const body = await c.req.json().catch(() => ({}))
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return c.json({ error: 'Invalid submission' }, 400)
  }

  const ts = await verifyTurnstile(body.turnstileToken, ip, c.env)
  if (!ts.ok) {
    return c.json(
      { error: ts.status === 503 ? 'Verification service unavailable' : 'Verification failed' },
      ts.status,
    )
  }

  const userName = str(body.user_name)
  const content = str(body.content)
  if (!userName || !content) {
    return c.json({ error: 'content & user_name required' }, 400)
  }
  if (userName.length > 30) {
    return c.json({ error: 'Name must be 30 characters or less' }, 400)
  }
  if (content.length > 500) {
    return c.json({ error: 'Comment must be 500 characters or less' }, 400)
  }

  const id = crypto.randomUUID()
  await c.env.DB.prepare(
    `INSERT INTO comments (id, content, user_name, profile_image, is_pinned, status)
     VALUES (?, ?, ?, NULL, 0, 'pending')`,
  )
    .bind(id, content, userName)
    .run()
  const row = await c.env.DB.prepare('SELECT * FROM comments WHERE id = ?').bind(id).first()

  if (c.env.DISCORD_WEBHOOK_URL) {
    c.executionCtx.waitUntil(
      notifyDiscordComment(c.env.DISCORD_WEBHOOK_URL, row).catch(console.error),
    )
  }

  return c.json({ ...pubComment(row), pending: true }, 201)
})

app.patch('/api/comments/:id/moderate', auth, async (c) => {
  const id = c.req.param('id')
  const existing = await c.env.DB.prepare('SELECT * FROM comments WHERE id = ?').bind(id).first()
  if (!existing) return c.json({ error: 'Not found' }, 404)

  const body = await c.req.json().catch(() => ({}))
  const nextStatus = body.status !== undefined ? body.status : existing.status
  if (!VALID_COMMENT_STATUSES.has(nextStatus)) {
    return c.json({ error: 'Invalid status' }, 400)
  }

  let nextReply = existing.admin_reply || ''
  let nextRepliedAt = existing.replied_at || null
  if (body.admin_reply !== undefined) {
    if (typeof body.admin_reply !== 'string') {
      return c.json({ error: 'Invalid admin_reply' }, 400)
    }
    const trimmed = body.admin_reply.trim()
    if (trimmed.length > 500) {
      return c.json({ error: 'Reply must be 500 characters or less' }, 400)
    }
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

  await c.env.DB.prepare(
    'UPDATE comments SET status = ?, admin_reply = ?, replied_at = ? WHERE id = ?',
  )
    .bind(nextStatus, nextReply, nextRepliedAt, id)
    .run()

  const updated = await c.env.DB.prepare('SELECT * FROM comments WHERE id = ?').bind(id).first()
  return c.json(pubComment(updated))
})

app.patch('/api/comments/:id/pin', auth, async (c) => {
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return c.json({ error: 'Invalid JSON' }, 400)
  }
  const { is_pinned } = body
  await c.env.DB.prepare('UPDATE comments SET is_pinned = ? WHERE id = ?')
    .bind(is_pinned ? 1 : 0, c.req.param('id'))
    .run()
  return c.json({ ok: true })
})

app.delete('/api/comments/:id', auth, async (c) => {
  await c.env.DB.prepare('DELETE FROM comments WHERE id = ?').bind(c.req.param('id')).run()
  return c.json({ ok: true })
})

// ---------- contact form ----------
// Relay ke formsubmit dari server: browser tidak lagi memanggil pihak ketiga
// langsung, sehingga Turnstile dan rate limit bisa ditegakkan sebelum kirim.
app.post('/api/contact', async (c) => {
  const ip = getClientIp(c)
  const rl = await checkRateLimit(c.env.DB, `contact:${ip}`, 3, 600)
  if (!rl.allowed) {
    c.header('Retry-After', String(rl.retryAfter))
    return c.json({ error: 'Too many requests. Try again later.' }, 429)
  }

  const body = await c.req.json().catch(() => ({}))
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return c.json({ error: 'Invalid submission' }, 400)
  }

  const ts = await verifyTurnstile(body.turnstileToken, ip, c.env)
  if (!ts.ok) {
    return c.json(
      { error: ts.status === 503 ? 'Verification service unavailable' : 'Verification failed' },
      ts.status,
    )
  }

  const name = str(body.name)
  const email = str(body.email)
  const message = str(body.message)
  if (!name || !email || !message) return c.json({ error: 'name, email & message required' }, 400)
  if (name.length > 80) return c.json({ error: 'Name must be 80 characters or less' }, 400)
  if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return c.json({ error: 'Invalid email' }, 400)
  }
  if (message.length > 2000) return c.json({ error: 'Message must be 2000 characters or less' }, 400)

  const settings = await readSettings(c.env.DB)
  const to = str(settings.connect?.contactEmail)

  // Email lewat formsubmit butuh aktivasi pemilik mailbox; bila belum aktif,
  // pesan tetap dikirim ke Discord supaya tidak hilang.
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

  if (!emailed && c.env.DISCORD_WEBHOOK_URL) {
    const hook = await fetch(c.env.DISCORD_WEBHOOK_URL, {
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
app.get('/api/counts', async (c) => {
  const [projects, certificates] = await Promise.all([
    c.env.DB.prepare('SELECT COUNT(*) AS n FROM projects WHERE is_published = 1').first(),
    c.env.DB.prepare('SELECT COUNT(*) AS n FROM certificates').first(),
  ])
  return c.json({ projects: projects.n, certificates: certificates.n })
})

// ---------- site settings ----------
app.get('/api/settings', async (c) => c.json(await readSettings(c.env.DB)))

app.put('/api/admin/settings/:group', auth, async (c) => {
  const group = c.req.param('group')
  if (!SITE_GROUPS.includes(group)) return c.json({ error: 'Not found' }, 404)

  const body = await c.req.json().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return c.json({ error: 'Invalid settings' }, 400)
  }

  const value = JSON.stringify(body)
  if (value.length > MAX_SETTINGS_BYTES) return c.json({ error: 'Settings too large' }, 413)

  await c.env.DB.prepare(
    `INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
  )
    .bind(group, value)
    .run()

  return c.json({ [group]: mergeSettings({ [group]: body })[group] })
})

app.delete('/api/admin/settings/:group', auth, async (c) => {
  const group = c.req.param('group')
  if (!SITE_GROUPS.includes(group)) return c.json({ error: 'Not found' }, 404)

  await c.env.DB.prepare('DELETE FROM site_settings WHERE key = ?').bind(group).run()
  return c.json({ [group]: DEFAULT_SETTINGS[group] })
})

// ---------- upload (R2) ----------
app.post('/api/upload', auth, async (c) => {
  const form = await c.req.formData().catch(() => null)
  if (!form) return c.json({ error: 'image required' }, 400)
  const file = form.get('file')
  if (!(file instanceof File) || !file.type.startsWith('image/')) {
    return c.json({ error: 'image required' }, 400)
  }
  if (file.size > MAX_UPLOAD_BYTES) return c.json({ error: 'max 5MB' }, 400)

  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg'
  const stem = `${Date.now()}-${toHex(crypto.getRandomValues(new Uint8Array(4)))}`
  const name = `${stem}.${ext}`
  await c.env.FILES.put(name, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type },
  })

  const thumb = form.get('thumb')
  if (
    ext === 'webp' &&
    thumb instanceof File &&
    thumb.type === 'image/webp' &&
    thumb.size > 0 &&
    thumb.size <= MAX_THUMB_BYTES
  ) {
    await c.env.FILES.put(`${stem}-640w.webp`, await thumb.arrayBuffer(), {
      httpMetadata: { contentType: 'image/webp' },
    })
  }

  return c.json({ url: `/uploads/${name}` })
})

app.get('/uploads/:name', async (c) => {
  const name = c.req.param('name')
  if (!/^[A-Za-z0-9._-]+$/.test(name)) return c.text('Not found', 404)

  let object = null
  if (c.req.query('w') === '640' && name.endsWith('.webp')) {
    const thumbName = `${name.slice(0, -5)}-640w.webp`
    object = await c.env.FILES.get(thumbName)
  }
  if (!object) {
    object = await c.env.FILES.get(name)
  }
  if (!object) return c.text('Not found', 404)

  const headers = new Headers()
  object.writeHttpMetadata(headers)
  headers.set('etag', object.httpEtag)
  headers.set('Cache-Control', 'public, max-age=31536000, immutable')
  return new Response(object.body, { headers })
})

// ---------- dynamic SEO ----------
app.get('/sitemap.xml', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT Title, created_at FROM projects WHERE is_published = 1 ORDER BY order_index ASC, id DESC',
  ).all()

  const entries = [
    { loc: 'https://maceng.my.id/', priority: '1.0' },
    { loc: 'https://maceng.my.id/cv', priority: '0.8' },
  ]

  for (const row of results) {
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

// /cv punya meta sendiri; tanpa ini crawler melihat meta home.
app.get('/cv', async (c) => {
  const settings = await readSettings(c.env.DB)
  const site = settings.brand?.siteName || 'Maceng'
  const canonical = 'https://maceng.my.id/cv'
  const title = `CV | ${site}, Front-End Web Developer`
  const description = `Curriculum Vitae ${site}, Front-End Web Developer dan mahasiswa Teknik Informatika.`
  const image = 'https://maceng.my.id/Meta.jpg'

  const indexReq = new Request(new URL('/', c.req.url), c.req.raw)
  const assetRes = await c.env.ASSETS.fetch(indexReq)

  const rewritten = new HTMLRewriter()
    .on('title', { element(el) { el.setInnerContent(title) } })
    .on('meta[name="description"]', {
      element(el) { el.setAttribute('content', description) },
    })
    .on('link[rel="canonical"]', {
      element(el) { el.setAttribute('href', canonical) },
    })
    .on('meta[property="og:title"]', {
      element(el) { el.setAttribute('content', title) },
    })
    .on('meta[property="og:description"]', {
      element(el) { el.setAttribute('content', description) },
    })
    .on('meta[property="og:url"]', {
      element(el) { el.setAttribute('content', canonical) },
    })
    .on('meta[property="og:image"]', {
      element(el) { el.setAttribute('content', image) },
    })
    .on('meta[name="twitter:url"]', {
      element(el) { el.setAttribute('content', canonical) },
    })
    .on('meta[name="twitter:title"]', {
      element(el) { el.setAttribute('content', title) },
    })
    .on('meta[name="twitter:description"]', {
      element(el) { el.setAttribute('content', description) },
    })
    .transform(assetRes)

  return rewritten
})

app.get('/project/:slug', async (c) => {
  const slug = c.req.param('slug')
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM projects WHERE is_published = 1 ORDER BY order_index ASC, id DESC',
  ).all()
  const project = results.find((row) => toSlug(row.Title) === slug)

  const indexReq = new Request(new URL('/', c.req.url), c.req.raw)
  const assetRes = await c.env.ASSETS.fetch(indexReq)

  if (!project) {
    return new Response(assetRes.body, { status: 404, headers: assetRes.headers })
  }

  const canonical = `https://maceng.my.id/project/${slug}`
  const title = `${project.Title} | Maceng`
  const description = (
    project.Description || `Project ${project.Title} oleh Maceng , Front-End Web Developer.`
  ).slice(0, 155)
  const image = project.Img
    ? project.Img.startsWith('http')
      ? project.Img
      : `https://maceng.my.id${project.Img.startsWith('/') ? '' : '/'}${project.Img}`
    : 'https://maceng.my.id/Meta.jpg'
  const techStack = JSON.parse(project.TechStack || '[]')
  const ldJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.Title,
    description: project.Description || '',
    url: canonical,
    image,
    keywords: techStack,
    author: {
      '@type': 'Person',
      name: 'Maceng',
      url: 'https://maceng.my.id',
    },
  }).replace(/<\//g, '<\\/')

  const rewritten = new HTMLRewriter()
    .on('title', {
      element(el) {
        el.setInnerContent(title)
      },
    })
    .on('meta[name="description"]', {
      element(el) {
        el.setAttribute('content', description)
      },
    })
    .on('link[rel="canonical"]', {
      element(el) {
        el.setAttribute('href', canonical)
      },
    })
    .on('meta[property="og:title"]', {
      element(el) {
        el.setAttribute('content', title)
      },
    })
    .on('meta[property="og:description"]', {
      element(el) {
        el.setAttribute('content', description)
      },
    })
    .on('meta[property="og:url"]', {
      element(el) {
        el.setAttribute('content', canonical)
      },
    })
    .on('meta[property="og:image"]', {
      element(el) {
        el.setAttribute('content', image)
      },
    })
    .on('meta[name="twitter:card"]', {
      element(el) {
        el.setAttribute('content', 'summary_large_image')
      },
    })
    .on('meta[name="twitter:url"]', {
      element(el) {
        el.setAttribute('content', canonical)
      },
    })
    .on('meta[name="twitter:title"]', {
      element(el) {
        el.setAttribute('content', title)
      },
    })
    .on('meta[name="twitter:description"]', {
      element(el) {
        el.setAttribute('content', description)
      },
    })
    .on('meta[name="twitter:image"]', {
      element(el) {
        el.setAttribute('content', image)
      },
    })
    .on('script[type="application/ld+json"]', {
      element(el) {
        el.setInnerContent(ldJson, { html: true })
      },
    })
    .transform(assetRes)

  return rewritten
})

// Sisa request: sajikan aset dari dist/ (SPA fallback ditangani assets config).
app.notFound(async (c) => {
  if (c.req.path.startsWith('/api/')) return c.json({ error: 'Not found' }, 404)
  const asset = await c.env.ASSETS.fetch(c.req.raw)
  if (asset.status !== 404) return asset
  // Rute halaman SPA tidak punya ekstensi file. Cek Accept saja tidak cukup:
  // crawler dan curl tidak mengirim text/html, dan dulu dapat 404 JSON.
  const looksLikeAsset = /\.[a-z0-9]+$/i.test(c.req.path)
  if (!looksLikeAsset && (c.req.method === 'GET' || c.req.method === 'HEAD')) {
    return c.env.ASSETS.fetch(new Request(new URL('/', c.req.url), c.req.raw))
  }
  return c.json({ error: 'Not found' }, 404)
})

app.onError((error, c) => {
  console.error(
    JSON.stringify({
      level: 'error',
      method: c.req.method,
      path: c.req.path,
      message: error?.message || String(error),
      stack: error?.stack,
    }),
  )
  return c.json({ error: 'Internal error' }, 500)
})

export default {
  fetch: (request, env, ctx) => app.fetch(request, env, ctx),
}
