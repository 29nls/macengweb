import { after, before, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import esbuild from 'esbuild'
import { Miniflare } from 'miniflare'

const DIST_INDEX = path.resolve('dist/index.html')

let mf
let db

before(async () => {
  if (!fs.existsSync(DIST_INDEX)) {
    throw new Error('dist/index.html not found. Run "npm run build" before "npm test".')
  }

  const built = await esbuild.build({
    entryPoints: [path.resolve('worker/index.js')],
    bundle: true,
    format: 'esm',
    write: false,
    platform: 'neutral',
    mainFields: ['browser', 'module', 'main'],
  })
  const script = built.outputFiles[0].text

  mf = new Miniflare({
    workers: [
      {
        config: {
          name: 'maceng',
          compatibilityDate: '2026-12-03',
          manifest: {
            mainModule: 'index.js',
            modules: {
              'index.js': { type: 'esm', contents: script },
            },
          },
          assets: {
            directory: path.resolve('dist'),
            runWorkerFirst: ['/*', '!/assets/*'],
            notFoundHandling: 'none',
            hasUserWorker: true,
          },
          env: {
            DB: { type: 'd1', name: 'maceng-db' },
            FILES: { type: 'r2', name: 'maceng-uploads' },
            ASSETS: { type: 'assets' },
            JWT_SECRET: { type: 'text', value: 'test-jwt-secret-value' },
            PBKDF2_ITERATIONS: { type: 'text', value: '1000' },
            ENVIRONMENT: { type: 'text', value: 'test' },
          },
        },
      },
    ],
  })
  db = await mf.getD1Database('DB')
  const schemaSql = fs
    .readFileSync(path.resolve('worker/schema.sql'), 'utf8')
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n')
  const statements = schemaSql
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean)
  for (const stmt of statements) {
    await db.prepare(stmt).run()
  }
})

after(async () => {
  if (mf) await mf.dispose()
})

const req = (pathname, { method = 'GET', headers = {}, body, ip = '10.0.0.1', redirect = 'manual', host = 'maceng.my.id' } = {}) =>
  mf.dispatchFetch(`https://${host}${pathname}`, {
    method,
    redirect,
    headers: {
      'CF-Connecting-IP': ip,
      ...headers,
    },
    body,
  })

const loginAsAdmin = async (ip = '10.0.0.10') => {
  const res = await req('/api/login', {
    method: 'POST',
    ip,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'maceng@local.dev', password: 'maceng123' }),
  })
  assert.equal(res.status, 200)
  const data = await res.json()
  assert.ok(data.token)
  return data.token
}

describe('Worker Integration Suite', () => {
  it('1. redirects www.maceng.my.id to apex with 301 preserving path and query', async () => {
    const res = await req('/project/demo?ref=share', { host: 'www.maceng.my.id' })
    assert.equal(res.status, 301)
    assert.equal(res.headers.get('location'), 'https://maceng.my.id/project/demo?ref=share')
  })

  it('2. enforces auth on admin/write routes and rate-limits /api/login on 11th request', async () => {
    for (const [method, pathname] of [
      ['GET', '/api/me'],
      ['GET', '/api/admin/projects'],
      ['GET', '/api/admin/comments'],
      ['POST', '/api/projects'],
      ['POST', '/api/upload'],
    ]) {
      const res = await req(pathname, { method })
      assert.equal(res.status, 401, `${method} ${pathname} should return 401`)
    }

    const token = await loginAsAdmin('10.0.1.1')
    const meRes = await req('/api/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
    assert.equal(meRes.status, 200)
    const me = await meRes.json()
    assert.equal(me.user.email, 'maceng@local.dev')

    const badRes = await req('/api/login', {
      method: 'POST',
      ip: '10.0.1.2',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'maceng@local.dev', password: 'wrong' }),
    })
    assert.equal(badRes.status, 401)

    for (let i = 2; i <= 10; i += 1) {
      const attempt = await req('/api/login', {
        method: 'POST',
        ip: '10.0.1.2',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'maceng@local.dev', password: 'wrong' }),
      })
      assert.equal(attempt.status, 401)
    }

    const blocked = await req('/api/login', {
      method: 'POST',
      ip: '10.0.1.2',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'maceng@local.dev', password: 'maceng123' }),
    })
    assert.equal(blocked.status, 429)
    assert.ok(blocked.headers.get('retry-after'))
  })

  it('3. isolates draft projects from public endpoints while exposing them under /api/admin/projects', async () => {
    const token = await loginAsAdmin('10.0.2.1')
    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }

    const pubCreate = await req('/api/projects', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        Title: 'Published Showcase',
        Description: 'Publicly visible project with case study.',
        Img: '/Meta.jpg',
        TechStack: ['React', 'Hono'],
        Features: ['SSR Meta'],
        Problem: 'Crawlers saw blank SPA shell.',
        Role: 'Full-stack edge engineer.',
        Impact: 'Dynamic OG tags per project.',
        is_published: true,
        order_index: 1,
      }),
    })
    assert.equal(pubCreate.status, 201)
    const pubProject = await pubCreate.json()
    assert.equal(pubProject.Problem, 'Crawlers saw blank SPA shell.')

    const draftCreate = await req('/api/projects', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        Title: 'Secret Draft Project',
        Description: 'Should never leak publicly.',
        is_published: false,
        order_index: 2,
      }),
    })
    assert.equal(draftCreate.status, 201)
    const draftProject = await draftCreate.json()

    const publicListRes = await req('/api/projects')
    assert.equal(publicListRes.status, 200)
    const publicList = await publicListRes.json()
    assert.equal(publicList.length, 1)
    assert.equal(publicList[0].id, pubProject.id)

    const draftPublicDetail = await req(`/api/projects/${draftProject.id}`)
    assert.equal(draftPublicDetail.status, 404)

    const adminListRes = await req('/api/admin/projects', {
      headers: { Authorization: `Bearer ${token}` },
    })
    assert.equal(adminListRes.status, 200)
    const adminList = await adminListRes.json()
    assert.equal(adminList.length, 2)

    const countsRes = await req('/api/counts')
    const counts = await countsRes.json()
    assert.equal(counts.projects, 1)

    const updateRes = await req(`/api/projects/${pubProject.id}`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        ...pubProject,
        Impact: 'Updated measurable impact.',
      }),
    })
    assert.equal(updateRes.status, 200)
    const updated = await updateRes.json()
    assert.equal(updated.Impact, 'Updated measurable impact.')

    const publishRes = await req(`/api/projects/${draftProject.id}/publish`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ is_published: true }),
    })
    assert.equal(publishRes.status, 200)

    const deleteRes = await req(`/api/projects/${draftProject.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
    assert.equal(deleteRes.status, 200)
  })

  it('4. moderates comments, ignores profile_image, supports admin_reply, and rate-limits 6th post', async () => {
    const token = await loginAsAdmin('10.0.3.1')

    const honeypotRes = await req('/api/comments', {
      method: 'POST',
      ip: '10.0.3.2',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_name: 'Bot',
        content: 'Buy links',
        website: 'http://spam.example',
      }),
    })
    assert.equal(honeypotRes.status, 400)

    const createRes = await req('/api/comments', {
      method: 'POST',
      ip: '10.0.3.3',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_name: 'Alice',
        content: 'Great portfolio!',
        profile_image: 'https://evil.example/avatar.png',
      }),
    })
    assert.equal(createRes.status, 201)
    const created = await createRes.json()
    assert.equal(created.status, 'pending')
    assert.equal(created.pending, true)
    assert.equal(created.profile_image, null)

    const publicBefore = await (await req('/api/comments')).json()
    assert.equal(publicBefore.length, 0)

    const adminComments = await (
      await req('/api/admin/comments', {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).json()
    assert.equal(adminComments.length, 1)
    assert.equal(adminComments[0].id, created.id)

    const modRes = await req(`/api/comments/${created.id}/moderate`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        status: 'approved',
        admin_reply: 'Thanks Alice!',
      }),
    })
    assert.equal(modRes.status, 200)
    const moderated = await modRes.json()
    assert.equal(moderated.status, 'approved')
    assert.equal(moderated.admin_reply, 'Thanks Alice!')
    assert.ok(moderated.replied_at)

    const publicAfter = await (await req('/api/comments')).json()
    assert.equal(publicAfter.length, 1)
    assert.equal(publicAfter[0].admin_reply, 'Thanks Alice!')

    for (let i = 2; i <= 5; i += 1) {
      const okRes = await req('/api/comments', {
        method: 'POST',
        ip: '10.0.3.3',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_name: 'User', content: `Msg ${i}` }),
      })
      assert.equal(okRes.status, 201)
    }

    const limitedRes = await req('/api/comments', {
      method: 'POST',
      ip: '10.0.3.3',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_name: 'User', content: 'Msg 6' }),
    })
    assert.equal(limitedRes.status, 429)
    assert.ok(limitedRes.headers.get('retry-after'))
  })

  it('5. uploads WebP main + 640w thumb to R2 and serves with immutable cache', async () => {
    const token = await loginAsAdmin('10.0.4.1')
    const mainBytes = new Uint8Array([82, 73, 70, 70, 1, 2, 3, 4])
    const thumbBytes = new Uint8Array([82, 73, 70, 70, 5, 6, 7, 8])

    const form = new FormData()
    form.append('file', new File([mainBytes], 'hero.webp', { type: 'image/webp' }))
    form.append('thumb', new File([thumbBytes], 'hero-640w.webp', { type: 'image/webp' }))

    const encoded = new Request('https://maceng.my.id/api/upload', {
      method: 'POST',
      body: form,
    })
    const uploadRes = await req('/api/upload', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': encoded.headers.get('content-type'),
      },
      body: await encoded.arrayBuffer(),
    })
    assert.equal(uploadRes.status, 200)
    const { url } = await uploadRes.json()
    assert.match(url, /^\/uploads\/.+\.webp$/)

    const fullRes = await req(url)
    assert.equal(fullRes.status, 200)
    assert.match(fullRes.headers.get('cache-control') || '', /immutable/)
    assert.deepEqual(new Uint8Array(await fullRes.arrayBuffer()), mainBytes)

    const thumbRes = await req(`${url}?w=640`)
    assert.equal(thumbRes.status, 200)
    assert.match(thumbRes.headers.get('cache-control') || '', /immutable/)
    assert.deepEqual(new Uint8Array(await thumbRes.arrayBuffer()), thumbBytes)
  })

  it('6. serves dynamic sitemap.xml, SSR project meta, SPA fallback, and /api/health', async () => {
    const token = await loginAsAdmin('10.0.5.1')
    await req('/api/projects', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        Title: 'Hidden Draft For SEO Test',
        Description: 'Must not appear in sitemap or /project/ route.',
        is_published: false,
      }),
    })

    const sitemapRes = await req('/sitemap.xml')
    assert.equal(sitemapRes.status, 200)
    assert.match(sitemapRes.headers.get('content-type') || '', /application\/xml/)
    const sitemapXml = await sitemapRes.text()
    assert.match(sitemapXml, /https:\/\/maceng\.my\.id\//)
    assert.match(sitemapXml, /https:\/\/maceng\.my\.id\/cv/)
    assert.match(sitemapXml, /https:\/\/maceng\.my\.id\/project\/published-showcase/)
    assert.doesNotMatch(sitemapXml, /hidden-draft-for-seo-test/)

    const detailRes = await req('/project/published-showcase', {
      headers: { Accept: 'text/html' },
    })
    assert.equal(detailRes.status, 200)
    const html = await detailRes.text()
    assert.match(html, /<title>Published Showcase \| Maceng<\/title>/)
    assert.match(html, /rel="canonical" href="https:\/\/maceng\.my\.id\/project\/published-showcase"/)
    assert.match(html, /property="og:title" content="Published Showcase \| Maceng"/)
    assert.match(html, /"@type":"CreativeWork"/)

    const draftDetailRes = await req('/project/hidden-draft-for-seo-test', {
      headers: { Accept: 'text/html' },
    })
    assert.equal(draftDetailRes.status, 404)

    const spaRes = await req('/cv', {
      headers: { Accept: 'text/html' },
    })
    assert.equal(spaRes.status, 200)

    // Tanpa Accept text/html (curl/crawler), /cv tetap SPA, bukan 404 JSON.
    const cvNoAccept = await req('/cv')
    assert.equal(cvNoAccept.status, 200)
    const cvHtml = await cvNoAccept.text()
    assert.match(cvHtml, /<title>CV \| Maceng, Front-End Web Developer<\/title>/)
    assert.match(cvHtml, /href="https:\/\/maceng\.my\.id\/cv"/)
    assert.match(await spaRes.text(), /id="cv-sheet"/)

    const homeRes = await req('/')
    assert.equal(homeRes.status, 200)
    const homeHtml = await homeRes.text()
    assert.match(homeHtml, /<h1[^>]*>Maceng, Front-End Web Developer<\/h1>/)
    assert.match(homeHtml, /href="mailto:[^"]+"[^>]*>Hire Me!<\/a>/)
    assert.doesNotMatch(homeHtml, /<form action="mailto:/)
    assert.match(homeHtml, /"@type":"FAQPage"/)
    assert.equal(homeRes.headers.get('x-content-type-options'), 'nosniff')
    const csp = homeRes.headers.get('content-security-policy') || ''
    assert.match(csp, /default-src 'self'/)
    assert.doesNotMatch(csp, /'unsafe-inline'/)
    assert.match(csp, /script-src[^;]*'nonce-[^']+'/)
    assert.match(homeHtml, /<a class="sr-only[^"]*" href="#main-content">Skip to main content<\/a>/)
    assert.match(homeHtml, /aria-label="GitHub, @Maceng" href="https:\/\/github\.com\/29nls"/)
    assert.match(homeHtml, /aria-label="Discord, Let&#39;s connect" href="https:\/\/discord\.com\/users\/879164703878807612"/)

    const privacyRes = await req('/privacy-policy')
    assert.equal(privacyRes.status, 200)
    assert.match(await privacyRes.text(), /<h1[^>]*>Privacy Policy<\/h1>/)

    const unknownRes = await req('/halaman-tidak-ada')
    assert.equal(unknownRes.status, 404)
    assert.match(await unknownRes.text(), /Page not found/)

    const missingAssetRes = await req('/assets/definitely-missing-bundle.js')
    assert.equal(missingAssetRes.status, 404)

    const healthRes = await req('/api/health')
    assert.equal(healthRes.status, 200)
    const health = await healthRes.json()
    assert.equal(health.ok, true)
    assert.equal(health.db, 'ok')
    assert.equal(typeof health.projects, 'number')
    assert.equal(typeof health.certificates, 'number')
  })

  it('7. serves and edits site settings only for authed admins', async () => {
    const initialRes = await req('/api/settings')
    assert.equal(initialRes.status, 200)
    const initial = await initialRes.json()
    assert.equal(
      initial.hero.tagline,
      'I build clear, accessible web interfaces with React and Cloudflare.',
    )
    assert.equal(initial.brand.siteName, 'Maceng')

    const anonPut = await req('/api/admin/settings/hero', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tagline: 'Tagline baru' }),
    })
    assert.equal(anonPut.status, 401)

    const token = await loginAsAdmin('10.0.6.1')
    const putRes = await req('/api/admin/settings/hero', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ tagline: 'Tagline baru' }),
    })
    assert.equal(putRes.status, 200)
    const putBody = await putRes.json()
    assert.equal(putBody.hero.tagline, 'Tagline baru')

    const afterPut = await (await req('/api/settings')).json()
    assert.equal(afterPut.hero.tagline, 'Tagline baru')
    assert.equal(afterPut.brand.siteName, 'Maceng')

    const delRes = await req('/api/admin/settings/hero', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
    assert.equal(delRes.status, 200)
    const delBody = await delRes.json()
    assert.equal(
      delBody.hero.tagline,
      'I build clear, accessible web interfaces with React and Cloudflare.',
    )

    const afterDelete = await (await req('/api/settings')).json()
    assert.equal(
      afterDelete.hero.tagline,
      'I build clear, accessible web interfaces with React and Cloudflare.',
    )

    const unknownGroup = await req('/api/admin/settings/nope', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ x: 1 }),
    })
    assert.equal(unknownGroup.status, 404)
  })

  it('8. relays contact submissions with Turnstile, honeypot and rate limit', async () => {
    // Di luar production, verifyTurnstile meloloskan token kosong bila secret
    // tidak diset, jadi test bisa fokus pada validasi dan relay.
    const honeypotRes = await req('/api/contact', {
      method: 'POST',
      ip: '10.0.8.1',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Bot',
        email: 'bot@example.com',
        message: 'spam',
        website: 'http://spam.example',
      }),
    })
    assert.equal(honeypotRes.status, 400)

    const missingRes = await req('/api/contact', {
      method: 'POST',
      ip: '10.0.8.2',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Alice', message: 'no email' }),
    })
    assert.equal(missingRes.status, 400)

    const badEmailRes = await req('/api/contact', {
      method: 'POST',
      ip: '10.0.8.3',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Alice', email: 'not-an-email', message: 'hi' }),
    })
    assert.equal(badEmailRes.status, 400)

    const longMessageRes = await req('/api/contact', {
      method: 'POST',
      ip: '10.0.8.4',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Alice', email: 'a@b.co', message: 'x'.repeat(2001) }),
    })
    assert.equal(longMessageRes.status, 400)

    for (let i = 1; i <= 3; i += 1) {
      const okRes = await req('/api/contact', {
        method: 'POST',
        ip: '10.0.8.5',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Alice', email: 'a@b.co', message: `Msg ${i}` }),
      })
      // Relay keluar ke formsubmit ditolak jaringan test: yang diuji di sini
      // adalah rate limit, bukan keberhasilan upstream.
      assert.notEqual(okRes.status, 429)
    }

    const limitedRes = await req('/api/contact', {
      method: 'POST',
      ip: '10.0.8.5',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Alice', email: 'a@b.co', message: 'Msg 4' }),
    })
    assert.equal(limitedRes.status, 429)
    assert.ok(limitedRes.headers.get('retry-after'))
  })

  it('9. rewrites project meta for published slugs and 404s drafts', async () => {
    const token = await loginAsAdmin('10.0.9.1')
    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }

    const created = await req('/api/projects', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        Title: 'Meta Rewrite Project',
        Description: 'Description used for the meta tags.',
        Img: '/Meta.jpg',
        TechStack: ['React', 'Hono'],
        is_published: true,
        order_index: 9,
      }),
    })
    assert.equal(created.status, 201)

    const page = await req('/project/meta-rewrite-project')
    assert.equal(page.status, 200)
    const html = await page.text()
    assert.match(html, /<title>Meta Rewrite Project \| Maceng<\/title>/)
    assert.match(html, /content="Description used for the meta tags\."/)
    assert.match(html, /href="https:\/\/maceng\.my\.id\/project\/meta-rewrite-project"/)
    assert.match(html, /"@type":"CreativeWork"/)

    const draftCreate = await req('/api/projects', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ Title: 'Draft Meta Project', is_published: false }),
    })
    const draft = await draftCreate.json()

    const draftPage = await req('/project/draft-meta-project')
    assert.equal(draftPage.status, 404)

    await req(`/api/projects/${draft.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
  })

  it('10. rejects malformed JSON bodies with 400 instead of 500', async () => {
    const token = await loginAsAdmin('10.0.10.1')
    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }

    for (const [method, pathname] of [
      ['POST', '/api/projects'],
      ['PUT', '/api/projects/1'],
      ['PATCH', '/api/projects/1/publish'],
      ['POST', '/api/certificates'],
      ['PATCH', '/api/comments/some-id/pin'],
    ]) {
      const res = await req(pathname, { method, headers: authHeaders, body: '{bad json' })
      assert.equal(res.status, 400, `${method} ${pathname} should return 400`)
      assert.equal((await res.json()).error, 'Invalid JSON')
    }

    const unknownApi = await req('/api/unknown-xyz')
    assert.equal(unknownApi.status, 404)
    assert.equal((await unknownApi.json()).error, 'Not found')
  })

  it('11. serves hashed /assets/* with immutable cache header', async () => {
    const html = fs.readFileSync(DIST_INDEX, 'utf8')
    const match = html.match(/assets\/index-[^"]+\.js/)
    assert.ok(match, 'hashed entry asset missing from dist/index.html')

    const hashedRes = await req(`/${match[0]}`)
    assert.equal(hashedRes.status, 200)
    assert.equal(hashedRes.headers.get('cache-control'), 'public, max-age=31536000, immutable')
    assert.ok(hashedRes.headers.get('etag'))
    await hashedRes.body?.cancel()

    const rootAssetRes = await req('/Meta.jpg')
    assert.equal(rootAssetRes.status, 200)
    assert.match(rootAssetRes.headers.get('cache-control') || '', /max-age=0/)
    await rootAssetRes.body?.cancel()
  })
})
