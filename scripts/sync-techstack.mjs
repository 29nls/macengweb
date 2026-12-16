// Menarik bahasa dari repo publik GitHub 29nls dan menulisnya ke src/site/techStack.json.
// Dipanggil sebelum `vite build` (lihat package.json "build"), jadi data ikut bundle
// dan tidak ada permintaan GitHub dari browser pengunjung.
//
// GITHUB_TOKEN opsional: tanpanya GitHub membatasi 60 permintaan/jam per IP.
// Gagal jaringan atau rate limit tidak boleh menggagalkan build; file lama dipakai.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const USER = process.env.GITHUB_USER || '29nls'
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/site/techStack.js')

// Urutan tampil dan label yang enak dibaca; bahasa lain ditambahkan di belakang.
const LABELS = {
  TypeScript: 'TypeScript',
  JavaScript: 'JavaScript',
  Python: 'Python',
  HTML: 'HTML',
  CSS: 'CSS',
  'C#': 'C#',
  Shell: 'Shell',
  Go: 'Go',
  Rust: 'Rust',
  Java: 'Java',
  PHP: 'PHP',
}

const ICONS = {
  TypeScript: 'typescript.svg',
  JavaScript: 'javascript.svg',
  Python: 'python.svg',
  HTML: 'html.svg',
  CSS: 'css.svg',
  'C#': null,
}

// GitHub mengembalikan [] untuk permintaan tanpa token pada akun ini, jadi build
// memakai gh CLI bila tersedia, lalu REST dengan GITHUB_TOKEN, lalu file lama.
const viaGhCli = () => {
  try {
    const out = execFileSync(
      'gh',
      ['api', `users/${USER}/repos?per_page=100`, '--paginate'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    )
    const parsed = JSON.parse(out)
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

const viaRest = async () => {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': `${USER}-portfolio-build` }
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`

  const repos = []
  for (let page = 1; page <= 3; page += 1) {
    const res = await fetch(
      `https://api.github.com/users/${USER}/repos?per_page=100&page=${page}&sort=pushed`,
      { headers },
    )
    if (!res.ok) throw new Error(`GitHub responded ${res.status}`)
    const batch = await res.json()
    if (!Array.isArray(batch) || batch.length === 0) break
    repos.push(...batch)
    if (batch.length < 100) break
  }
  return repos
}

const readExisting = () => {
  try {
    const source = fs.readFileSync(OUT, 'utf8')
    const json = source.slice(source.indexOf('{'), source.lastIndexOf('}') + 1)
    return JSON.parse(json)
  } catch {
    return null
  }
}

// Ditulis sebagai modul ESM, bukan .json: server Node, Vite, dan Worker sama-sama
// mengimpornya tanpa import attribute.
const write = (data) => {
  // Tulis hanya bila isinya berubah. generatedAt sendirian tidak cukup alasan
  // untuk mengotori working tree setiap build.
  const existing = readExisting()
  if (existing && JSON.stringify(existing.items) === JSON.stringify(data.items)) {
    console.log(
      `techstack: ${data.items.length} entries from GitHub ${data.user}, tidak berubah`,
    )
    return
  }
  const body = `// Dibuat otomatis oleh scripts/sync-techstack.mjs. Jangan diedit tangan.\n`
    + `export default ${JSON.stringify(data, null, 2)}\n`
  fs.writeFileSync(OUT, body)
  console.log(
    `techstack: ${data.items.length} entries from GitHub ${data.user} (${data.items.map((i) => i.label).join(', ')})`,
  )
}

const main = async () => {
  const repos = viaGhCli() ?? (await viaRest())

  const counts = new Map()
  for (const repo of repos) {
    if (repo.fork || repo.archived) continue
    const lang = repo.language
    if (!lang) continue
    counts.set(lang, (counts.get(lang) || 0) + 1)
  }

  if (counts.size === 0) {
    throw new Error(
      `no languages found in GitHub repositories (${repos.length} repos seen). ` +
        'Set GITHUB_TOKEN or run `gh auth login`; unauthenticated listing can return an empty array.',
    )
  }

  // Satu repo di luar fondasi web (HTML/CSS) belum cukup mewakili stack,
  // misalnya Tcl yang hanya muncul dari satu repo kecil.
  const KEEP_SINGLE = new Set(['HTML', 'CSS'])
  const items = [...counts.entries()]
    .filter(([language, repos]) => repos >= 2 || KEEP_SINGLE.has(language))
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([language, repos]) => ({
      label: LABELS[language] || language,
      language,
      repos,
      icon: ICONS[language] ?? null,
    }))

  write({ user: USER, generatedAt: new Date().toISOString(), items })
}

main().catch((error) => {
  const existing = readExisting()
  if (existing?.items?.length) {
    console.warn(`techstack: GitHub sync failed (${error.message}); keeping ${OUT}`)
    return
  }
  console.warn(`techstack: GitHub sync failed (${error.message}); writing an empty list`)
  write({ user: USER, generatedAt: new Date().toISOString(), items: [] })
})
