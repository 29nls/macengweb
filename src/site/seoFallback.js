// Static, crawlable HTML rendered into #root for crawlers and browsers before
// React mounts. The client app replaces this content on hydration.
import { DEFAULT_EMAIL, FAQ_ITEMS, SITE_URL, TECH_NOTES, TECH_SUMMARY, validSocialLinks } from './seoMeta.js'
import { HOME_PROCESS, HOME_SERVICES, HOME_STANDARDS, PROJECT_CTA } from './homeContent.js'
import { toSlug } from '../utils/slug.js'

export const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const asList = (value) => {
  if (Array.isArray(value)) return value.filter((item) => item !== null && item !== undefined)
  if (typeof value !== 'string' || !value.trim()) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const normalizeProject = (project) => ({
  ...project,
  TechStack: asList(project?.TechStack),
  Features: asList(project?.Features),
})

const normalizeProjects = (projects) =>
  (Array.isArray(projects) ? projects : []).map(normalizeProject).filter((project) => project.Title)

const siteNameOf = (settings) => settings?.brand?.siteName || 'Maceng'
const emailOf = (settings) => settings?.connect?.contactEmail || DEFAULT_EMAIL

const navClass =
  'inline-flex min-h-11 min-w-11 items-center justify-center text-xs font-extrabold uppercase leading-none tracking-tight2 text-muted transition-colors duration-200 hover:text-accent'

const primaryAction =
  'inline-flex min-h-11 items-center justify-center rounded-full border border-accent bg-accent px-5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-accentbright'

const secondaryAction =
  'inline-flex min-h-11 items-center justify-center rounded-full border border-line px-5 text-sm font-medium text-muted transition-colors duration-200 hover:border-ink/40 hover:text-ink'

const linkClass = 'text-accent underline decoration-accent/40 underline-offset-4 hover:text-accentbright'

const relatedLinkClass = `inline-flex min-h-11 min-w-11 items-center justify-center ${linkClass}`

const PRIVACY_RELATED_LINKS = [
  ['/about', 'Tentang Maceng'],
  ['/cv', 'CV dan pengalaman'],
  ['/#Portofolio', 'Portofolio proyek'],
  ['/#Contact', 'Kontak'],
  ['/terms-of-service', 'Syarat dan Ketentuan'],
  ['/', 'Beranda'],
]

const TERMS_RELATED_LINKS = [
  ['/privacy-policy', 'Kebijakan Privasi'],
  ['/about', 'Tentang Maceng'],
  ['/cv', 'CV dan pengalaman'],
  ['/#Portofolio', 'Portofolio proyek'],
  ['/#Contact', 'Kontak'],
  ['/', 'Beranda'],
]

const ABOUT_RELATED_LINKS = [
  ['/cv', 'CV dan pengalaman'],
  ['/privacy-policy', 'Kebijakan Privasi'],
  ['/terms-of-service', 'Syarat dan Ketentuan'],
  ['/#Portofolio', 'Portofolio proyek'],
  ['/#FAQ', 'Pertanyaan umum'],
  ['/#Contact', 'Kontak'],
]

const CV_RELATED_LINKS = [
  ['/about', 'Tentang Maceng'],
  ['/#Portofolio', 'Portofolio proyek'],
  ['/#Contact', 'Kontak'],
  ['/privacy-policy', 'Kebijakan Privasi'],
  ['/terms-of-service', 'Syarat dan Ketentuan'],
  ['/', 'Beranda'],
]

const PROJECT_RELATED_LINKS = [
  ['/#Portofolio', 'Daftar portofolio'],
  ['/about', 'Tentang Maceng'],
  ['/cv', 'CV dan pengalaman'],
  ['/#Contact', 'Hubungi saya'],
  ['/', 'Beranda'],
]

const relatedLinksList = (links, heading = 'Halaman terkait') => `
  <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">${esc(heading)}</h2>
  <ul class="flex flex-wrap gap-x-5 gap-y-1 text-sm">
    ${links.map(([href, label]) => `<li><a class="${relatedLinkClass}" href="${esc(href)}">${esc(label)}</a></li>`).join('\n    ')}
  </ul>`

const headerHtml = (settings) => {
  const siteName = siteNameOf(settings)
  const links = [
    ['/', 'Beranda'],
    ['/about', 'Tentang'],
    ['/#Portofolio', 'Portofolio'],
    ['/cv', 'CV'],
    ['/#FAQ', 'FAQ'],
    ['/#Contact', 'Kontak'],
  ]
  return `
  <a class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:border focus:border-accent focus:bg-surface-deep focus:px-4 focus:py-2 focus:text-sm focus:text-ink" href="#main-content">Lewati ke konten utama</a>
  <header class="border-b border-line-soft bg-surface-deep px-[3%] lg:px-[14%]">
    <div class="flex min-h-14 flex-wrap items-center justify-between gap-2 py-2">
      <a href="/" class="inline-flex min-h-11 items-center font-display text-base font-bold tracking-tight2 text-ink">${esc(siteName)}</a>
      <nav aria-label="Navigasi utama" class="flex flex-wrap items-center gap-x-4 gap-y-1">
        ${links.map(([href, label]) => `<a href="${href}" class="${navClass}">${label}</a>`).join('\n        ')}
      </nav>
    </div>
  </header>`
}

const socialLinksHtml = (settings) => {
  const links = validSocialLinks(settings?.connect?.links)
  const email = emailOf(settings)
  const items = links.map((link) => {
    const label = link.label || link.name
    const accessibleLabel = link.handle ? `${label}, ${link.handle}` : label
    return `<li><a class="inline-flex min-h-11 min-w-11 items-center ${linkClass}" aria-label="${esc(accessibleLabel)}" href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a></li>`
  })
  if (email) {
    items.push(
      `<li><a class="inline-flex min-h-11 min-w-11 items-center ${linkClass}" href="mailto:${esc(email)}">${esc(email)}</a></li>`,
    )
  }
  return items.length ? `<ul class="flex flex-wrap gap-x-5 gap-y-2 text-sm">${items.join('')}</ul>` : ''
}

const footerHtml = (settings, year) => {
  const siteName = siteNameOf(settings)
  const links = [
    ['/', 'Beranda'],
    ['/about', 'Tentang'],
    ['/cv', 'CV'],
    ['/#Portofolio', 'Portofolio'],
    ['/#Contact', 'Kontak'],
    ['/privacy-policy', 'Kebijakan Privasi'],
    ['/terms-of-service', 'Syarat dan Ketentuan'],
    ['/sitemap.xml', 'Sitemap'],
  ]
  return `
  <footer class="border-t border-line bg-surface px-[3%] py-10 lg:px-[14%]">
    <p class="font-display text-[clamp(2.6rem,9vw,8rem)] font-black uppercase leading-[0.9] tracking-tighter text-ink">${esc(siteName)}</p>
    <div class="mt-6 flex flex-col gap-4 border-t border-line pt-6">
      <nav aria-label="Navigasi footer" class="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        ${links.map(([href, label]) => `<a class="inline-flex min-h-11 min-w-11 items-center justify-center text-muted transition-colors duration-200 hover:text-ink" href="${href}">${label}</a>`).join('\n        ')}
      </nav>
      ${socialLinksHtml(settings)}
      <p class="text-xs text-quiet">&copy; ${year} ${esc(siteName)}. Semua hak dilindungi.</p>
    </div>
  </footer>`
}

const layout = (settings, body) =>
  `${headerHtml(settings)}<main id="main-content" class="bg-surface">${body}</main>${footerHtml(settings, new Date().getFullYear())}`

const sectionShell = (id, inner, extra = '') =>
  `<section id="${id}" class="border-t border-line bg-surface px-[3%] py-16 text-ink lg:px-[14%] ${extra}">
    <div class="space-y-6">${inner}</div>
  </section>`

const sectionHeading = (label, title) => `
  <div class="space-y-3">
    <p class="flex items-center gap-3 font-display text-xs font-extrabold uppercase leading-none tracking-tight2 text-quiet"><span class="h-px w-6 bg-line" aria-hidden="true"></span>${esc(label)}</p>
    <h2 class="max-w-3xl font-display text-3xl font-black uppercase leading-heading tracking-tighter text-ink sm:text-4xl lg:text-[44px] lg:leading-[1.05]">${esc(title)}</h2>
  </div>`

const aboutSectionHtml = (settings) => {
  const about = settings?.about || {}
  const siteName = siteNameOf(settings)
  if (!about.heading && !about.summary) return ''
  return sectionShell(
    'About',
    `${sectionHeading('Tentang', about.heading || `Tentang ${siteName}`)}
    <div class="grid gap-10 lg:grid-cols-2 lg:items-start">
      <div class="space-y-5">
        ${about.summary ? `<p class="max-w-xl text-base leading-relaxed text-muted">${esc(about.summary)}</p>` : ''}
        ${about.quote ? `<blockquote class="border-l border-accent pl-4 text-sm italic text-muted">${esc(about.quote)}</blockquote>` : ''}
        <div class="flex flex-wrap gap-3">
          <a class="${primaryAction}" href="/cv">Lihat dan unduh CV</a>
          <a class="${secondaryAction}" href="/about">Tentang lengkap</a>
          <a class="${secondaryAction}" href="#Portofolio">Lihat proyek</a>
        </div>
      </div>
      ${
        about.photoUrl
          ? `<div class="flex justify-start lg:justify-end"><img src="${esc(about.photoUrl)}" alt="Foto profil ${esc(siteName)}" width="640" height="1046" loading="lazy" decoding="async" class="h-80 w-72 border border-line bg-surface-deep object-cover" /></div>`
          : ''
      }
    </div>`,
  )
}

const servicesSectionHtml = () => sectionShell(
  HOME_SERVICES.id,
  `${sectionHeading(HOME_SERVICES.label, HOME_SERVICES.title)}
  <p class="max-w-3xl text-base leading-relaxed text-muted">${esc(HOME_SERVICES.intro)}</p>
  <ul class="grid gap-3 text-sm leading-relaxed text-muted sm:grid-cols-2">
    ${HOME_SERVICES.items.map((item) => `<li class="border border-line bg-surface-deep p-4">${esc(item)}</li>`).join('\n    ')}
  </ul>`,
)

const skillsSectionHtml = (settings) => {
  const cv = settings?.cv || {}
  const groups = Array.isArray(cv.skills) ? cv.skills.filter((group) => asList(group?.items).length) : []
  const techItems = asList(settings?.techstack?.items)
  if (!groups.length && !techItems.length) return ''
  const groupHtml = groups
    .map(
      (group) => `<div class="border border-line bg-surface-deep p-4">
        <h3 class="text-sm font-semibold text-ink">${esc(group.group)}</h3>
        <ul class="mt-2 space-y-1 text-sm leading-relaxed text-muted">${asList(group.items).map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
      </div>`,
    )
    .join('')
  const repoHtml = techItems.length
    ? `<p class="text-sm leading-relaxed text-muted">Bahasa utama di repositori publik GitHub ${esc(settings?.techstack?.user || '29nls')}: ${techItems
        .map((item) => `${esc(item.label)} (${Number(item.repos) || 0} repositori)`)
        .join(', ')}.</p>`
    : ''
  return sectionShell(
    'Keahlian',
    `${sectionHeading('Keahlian', 'Teknologi yang saya pakai')}
    ${repoHtml}
    <div class="grid gap-4 sm:grid-cols-3">${groupHtml}</div>`,
  )
}

const projectMetaHtml = (project) => {
  const points = [
    project.Problem ? `<p class="text-sm leading-relaxed text-muted"><strong class="text-ink">Tantangan:</strong> ${esc(project.Problem)}</p>` : '',
    project.Role ? `<p class="text-sm leading-relaxed text-muted"><strong class="text-ink">Peran:</strong> ${esc(project.Role)}</p>` : '',
    project.Impact ? `<p class="text-sm leading-relaxed text-muted"><strong class="text-ink">Hasil:</strong> ${esc(project.Impact)}</p>` : '',
  ].filter(Boolean)
  const features = project.Features.length
    ? `<ul class="space-y-1 text-sm leading-relaxed text-muted">${project.Features.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`
    : ''
  const tech = project.TechStack.length
    ? `<p class="text-xs uppercase tracking-tighter text-quiet">Teknologi: ${esc(project.TechStack.join(', '))}</p>`
    : ''
  const link = project.Link && /^https?:\/\//i.test(project.Link)
    ? `<p class="text-sm"><a class="${linkClass}" href="${esc(project.Link)}" target="_blank" rel="noopener noreferrer">Buka demo ${esc(project.Title)}</a></p>`
    : ''
  return `${points.join('')}${features ? `<div><p class="mb-1 text-sm font-medium text-ink">Fitur utama</p>${features}</div>` : ''}${tech}${link}`
}

const projectsSectionHtml = (settings, projects) => {
  const showcase = settings?.showcase || {}
  const cards = projects
    .map((project) => {
      const slug = toSlug(project.Title)
      const url = `/project/${slug}`
      return `<article class="space-y-4 border border-line bg-surface-deep p-6">
        <h3 class="font-display text-xl font-bold tracking-tight2 text-ink"><a class="${linkClass}" href="${url}">${esc(project.Title)}</a></h3>
        ${project.Description ? `<p class="text-base leading-relaxed text-muted">${esc(project.Description)}</p>` : ''}
        ${project.Img ? `<img src="${esc(project.Img)}" alt="${esc(project.Title)}" width="1280" height="720" loading="lazy" decoding="async" class="w-full border border-line object-cover" />` : ''}
        ${projectMetaHtml(project)}
        <p class="text-sm"><a class="${linkClass}" href="${url}">Lihat detail proyek ${esc(project.Title)}</a></p>
      </article>`
    })
    .join('')
  const body = cards || '<p class="text-sm leading-relaxed text-muted">Proyek yang sudah dipublikasikan akan tampil di halaman ini.</p>'
  return sectionShell(
    'Portofolio',
    `${sectionHeading('Karya', showcase.heading || 'Portofolio')}
    ${showcase.subheading ? `<p class="max-w-2xl text-base leading-relaxed text-muted">${esc(showcase.subheading)}</p>` : ''}
    <div class="space-y-6">${body}</div>`,
  )
}

const certificatesNoteHtml = (certificates) => {
  const count = Array.isArray(certificates) ? certificates.length : 0
  return `<p class="text-sm leading-relaxed text-muted">${count > 0 ? `Ada ${count} sertifikat kursus yang tercatat di arsip portofolio.` : 'Sertifikat yang sudah ditambahkan akan tampil di arsip portofolio.'} <a class="${linkClass}" href="/cv">Lihat CV dan arsip sertifikat</a>.</p>`
}

const processSectionHtml = () => sectionShell(
  HOME_PROCESS.id,
  `${sectionHeading(HOME_PROCESS.label, HOME_PROCESS.title)}
  <ol class="space-y-3 text-base leading-relaxed text-muted">
    ${HOME_PROCESS.steps
      .map(
        (step, index) =>
          `<li><strong class="text-ink">${index + 1}. ${esc(step.title)}.</strong> ${esc(step.body)}</li>`,
      )
      .join('\n    ')}
  </ol>`,
)

const standardsSectionHtml = () => sectionShell(
  HOME_STANDARDS.id,
  `${sectionHeading(HOME_STANDARDS.label, HOME_STANDARDS.title)}
  <ul class="grid gap-3 text-base leading-relaxed text-muted sm:grid-cols-2">
    ${HOME_STANDARDS.items.map((item) => `<li class="border border-line bg-surface-deep p-4">${esc(item)}</li>`).join('\n    ')}
  </ul>`,
)

const projectCtaSectionHtml = () => `
      <section class="space-y-6 border-t border-line pt-10">
        <div class="space-y-3">
          <p class="flex items-center gap-3 font-display text-xs font-extrabold uppercase leading-none tracking-tight2 text-quiet"><span class="h-px w-6 bg-line" aria-hidden="true"></span>${esc(PROJECT_CTA.label)}</p>
          <h2 class="font-display text-2xl font-black uppercase leading-heading tracking-tighter text-ink md:text-[32px]">${esc(PROJECT_CTA.title)}</h2>
          <p class="max-w-2xl text-base leading-relaxed text-muted">${esc(PROJECT_CTA.intro)}</p>
        </div>
        <ul class="grid gap-3 text-sm leading-relaxed text-muted sm:grid-cols-2">
          ${HOME_SERVICES.items.map((item) => `<li class="border border-line bg-surface-deep p-4">${esc(item)}</li>`).join('\n          ')}
        </ul>
        <div class="flex flex-wrap gap-3">
          <a class="${primaryAction}" href="/#Contact">Hubungi saya</a>
          <a class="${secondaryAction}" href="/cv">Lihat CV</a>
          <a class="${secondaryAction}" href="/about">Tentang saya</a>
        </div>
      </section>`

const faqSectionHtml = () => sectionShell(
  'FAQ',
  `${sectionHeading('FAQ', 'Pertanyaan yang sering diajukan')}
  <div class="space-y-6">
    ${FAQ_ITEMS.map(
      (item) => `<div class="border border-line bg-surface-deep p-5">
        <h3 class="text-base font-semibold text-ink">${esc(item.question)}</h3>
        <p class="mt-2 text-base leading-relaxed text-muted">${esc(item.answer)}</p>
      </div>`,
    ).join('')}
  </div>`,
)

const commentsSectionHtml = (comments) => {
  const list = Array.isArray(comments) ? comments.filter((item) => item?.content) : []
  if (!list.length) return ''
  return sectionShell(
    'Komentar',
    `${sectionHeading('Komentar', 'Komentar pengunjung')}
    <ul class="space-y-4">
      ${list
        .map(
          (comment) => `<li class="border border-line bg-surface-deep p-5">
            <p class="text-sm font-medium text-ink">${esc(comment.user_name || 'Pengunjung')}</p>
            <p class="mt-2 text-base leading-relaxed text-muted">${esc(comment.content)}</p>
            ${comment.admin_reply ? `<p class="mt-3 border-l border-accent pl-3 text-sm leading-relaxed text-muted">Balasan admin: ${esc(comment.admin_reply)}</p>` : ''}
          </li>`,
        )
        .join('')}
    </ul>`,
  )
}

const contactSectionHtml = (settings) => {
  const email = emailOf(settings)
  return sectionShell(
    'Contact',
    `${sectionHeading('Kontak', 'Hubungi saya')}
    <p class="max-w-2xl text-base leading-relaxed text-muted">Punya pertanyaan, ide proyek, atau ingin berdiskusi? Kirim pesan melalui formulir di bawah atau email langsung ke <a class="${linkClass}" href="mailto:${esc(email)}">${esc(email)}</a>. Saya biasanya membalas melalui email.</p>
    <div class="grid gap-8 lg:grid-cols-2">
      <form action="mailto:${esc(email)}" method="post" enctype="text/plain" class="space-y-5 border border-line bg-surface-deep p-6">
        <div class="space-y-2">
          <label for="contact-name" class="block text-sm font-medium text-muted">Nama</label>
          <input id="contact-name" name="name" type="text" autocomplete="name" placeholder="Nama Anda" required class="w-full border border-line bg-surface-deep px-4 py-3 text-sm text-ink" />
        </div>
        <div class="space-y-2">
          <label for="contact-email" class="block text-sm font-medium text-muted">Email</label>
          <input id="contact-email" name="email" type="email" autocomplete="email" placeholder="Email Anda" required class="w-full border border-line bg-surface-deep px-4 py-3 text-sm text-ink" />
        </div>
        <div class="space-y-2">
          <label for="contact-message" class="block text-sm font-medium text-muted">Pesan</label>
          <textarea id="contact-message" name="message" rows="5" placeholder="Ceritakan kebutuhan atau pertanyaan Anda" required class="w-full border border-line bg-surface-deep px-4 py-3 text-sm text-ink"></textarea>
        </div>
        <button type="submit" class="${primaryAction} w-full">Kirim Pesan</button>
        <p class="text-xs leading-relaxed text-quiet">Formulir ini membuka aplikasi email Anda. Pada versi interaktif, pesan dikirim lewat API situs dengan verifikasi Turnstile dan rate limit.</p>
      </form>
      <div class="space-y-4 border border-line bg-surface-deep p-6">
        <h3 class="text-base font-semibold text-ink">Kontak dan tautan</h3>
        ${socialLinksHtml(settings)}
        <p class="text-sm leading-relaxed text-muted">Lokasi: Indonesia. Waktu respons dapat berbeda tergantung jadwal kuliah dan proyek yang sedang berjalan.</p>
        <div class="flex flex-wrap gap-3">
          <a class="${secondaryAction}" href="/cv">Lihat CV</a>
          <a class="${secondaryAction}" href="/#Portofolio">Lihat portofolio</a>
        </div>
      </div>
    </div>`,
  )
}

export const renderHomeFallback = ({ settings = {}, projects = [], certificates = [], comments = [] } = {}) => {
  const hero = settings.hero || {}
  const roles = asList(hero.roles)
  const techStack = asList(hero.techStack)
  const normProjects = normalizeProjects(projects)
  const siteName = siteNameOf(settings)

  const body = `
  <section id="Home" class="px-[3%] py-16 text-ink lg:px-[14%]">
    <div class="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:items-center">
      <div class="space-y-6">
        ${hero.eyebrow ? `<p class="font-display text-xs font-extrabold uppercase leading-none tracking-tight2 text-quiet">${esc(hero.eyebrow)}</p>` : ''}
        <h1 class="max-w-2xl font-display text-4xl font-black uppercase leading-heading tracking-tighter text-ink sm:text-5xl lg:text-6xl">${esc(siteName)}, Front-End Web Developer</h1>
        ${roles.length ? `<p class="border-l border-line pl-3 text-sm text-muted">${esc(roles.join(' / '))}</p>` : ''}
        <p class="max-w-xl text-lg leading-snug text-ink sm:text-xl">${esc(hero.tagline || 'Membangun antarmuka web yang jelas, cepat, dan aksesibel dengan React dan Cloudflare.')}</p>
        <p class="max-w-xl text-base leading-relaxed text-muted">Saya ${esc(siteName)}, mahasiswa Teknik Informatika yang berfokus pada pengembangan Front-End. Saya membangun antarmuka React, dashboard admin, dan API edge di Cloudflare Workers untuk kebutuhan portofolio, bisnis kecil, dan proyek kolaborasi.</p>
        ${techStack.length ? `<ul class="flex flex-wrap gap-2">${techStack.map((tech) => `<li class="inline-flex items-center rounded-chip border border-line px-3 py-1 text-xs uppercase leading-none tracking-tighter text-muted">${esc(tech)}</li>`).join('')}</ul>` : ''}
        <div class="flex flex-wrap gap-3">
          <a class="${primaryAction}" href="#Portofolio">Lihat Portofolio</a>
          <a class="${secondaryAction}" href="#Contact">Hubungi Saya</a>
          <a class="${secondaryAction}" href="/cv">Lihat dan Unduh CV</a>
        </div>
      </div>
      <img src="/portfolio-cv-preview.webp" alt="Pratinjau halaman CV ${esc(siteName)}" width="900" height="900" loading="eager" fetchpriority="high" decoding="async" class="w-full border border-line bg-surface-deep object-cover" />
    </div>
  </section>
  ${aboutSectionHtml(settings)}
  ${servicesSectionHtml()}
  ${skillsSectionHtml(settings)}
  ${projectsSectionHtml(settings, normProjects)}
  ${sectionShell('Sertifikat', `${sectionHeading('Sertifikat', 'Arsip sertifikat')}${certificatesNoteHtml(certificates)}`)}
  ${processSectionHtml()}
  ${standardsSectionHtml()}
  ${faqSectionHtml()}
  ${commentsSectionHtml(comments)}
  ${contactSectionHtml(settings)}`

  return layout(settings, body)
}

export const renderAboutContent = ({ settings = {}, projects = [], certificates = [] } = {}) => {
  const about = settings.about || {}
  const cv = settings.cv || {}
  const siteName = siteNameOf(settings)
  const experience = cv.experience || {}
  const education = cv.education || {}
  const bullets = asList(experience.bullets)
  const normProjects = normalizeProjects(projects)

  const body = `
  <section class="border-b border-line bg-surface px-[3%] py-16 text-ink lg:px-[14%]">
    <div class="space-y-4">
      <p class="font-display text-xs font-extrabold uppercase leading-none tracking-tight2 text-quiet">Tentang</p>
      <h1 class="max-w-3xl font-display text-4xl font-black uppercase leading-heading tracking-tighter text-ink sm:text-5xl">Tentang ${esc(siteName)}</h1>
      <p class="max-w-2xl text-base leading-relaxed text-muted">${esc(about.summary || `Halaman ini menjelaskan siapa ${siteName}, keahlian teknis, pengalaman, dan cara menghubungi.`)}</p>
    </div>
  </section>
  ${aboutSectionHtml(settings)}
  <section class="border-t border-line bg-surface px-[3%] py-16 text-ink lg:px-[14%]">
    <div class="grid gap-8 lg:grid-cols-2">
      <div class="space-y-4 border border-line bg-surface-deep p-6">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Latar belakang dan pengalaman</h2>
        ${experience.role ? `<p class="text-base font-medium text-ink">${esc(experience.role)}${experience.period ? `, ${esc(experience.period)}` : ''}</p>` : ''}
        ${experience.org ? `<p class="text-sm text-quiet">${esc(experience.org)}</p>` : ''}
        ${bullets.length ? `<ul class="space-y-2 text-base leading-relaxed text-muted">${bullets.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>` : ''}
        ${cv.summary ? `<p class="text-base leading-relaxed text-muted">${esc(cv.summary)}</p>` : ''}
      </div>
      <div class="space-y-4 border border-line bg-surface-deep p-6">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Pendidikan dan sertifikasi</h2>
        ${education.school ? `<p class="text-base font-medium text-ink">${esc(education.school)}${education.status ? `, ${esc(education.status)}` : ''}</p>` : ''}
        ${education.note ? `<p class="text-base leading-relaxed text-muted">${esc(education.note)}</p>` : ''}
        <p class="text-base leading-relaxed text-muted">${certificates.length > 0 ? `${certificates.length} sertifikat kursus tercatat di arsip portofolio.` : 'Sertifikat yang ditambahkan lewat dashboard akan tampil di arsip portofolio.'}</p>
        ${about.quote ? `<blockquote class="border-l border-accent pl-4 text-sm italic text-muted">${esc(about.quote)}</blockquote>` : ''}
      </div>
    </div>
  </section>
  ${skillsSectionHtml(settings)}
  ${normProjects.length ? projectsSectionHtml(settings, normProjects) : ''}
  ${processSectionHtml()}
  ${contactSectionHtml(settings)}
  <section class="border-t border-line bg-surface px-[3%] py-16 text-ink lg:px-[14%]">
    <div class="max-w-3xl space-y-3">
      ${relatedLinksList(ABOUT_RELATED_LINKS)}
    </div>
  </section>`

  return body
}

export const renderAboutFallback = (options = {}) =>
  layout(options.settings || {}, renderAboutContent(options))

export const renderCvFallback = ({ settings = {}, projects = [], certificates = [] } = {}) => {
  const cv = settings.cv || {}
  const siteName = siteNameOf(settings)
  const email = emailOf(settings)
  const experience = cv.experience || {}
  const education = cv.education || {}
  const bullets = asList(experience.bullets)
  const skills = Array.isArray(cv.skills) ? cv.skills.filter((group) => asList(group?.items).length) : []
  const normProjects = normalizeProjects(projects).slice(0, 4)

  const body = `
  <section class="bg-surface px-[3%] py-10 text-ink lg:px-[14%]">
    <div class="mx-auto max-w-4xl space-y-8 border border-line bg-surface p-6 sm:p-10" id="cv-sheet">
      <header class="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 class="text-3xl font-medium tracking-tightest text-ink sm:text-4xl">${esc(siteName)}</h1>
          <p class="mt-1 text-sm text-muted">Front-End Web Developer, Teknik Informatika</p>
        </div>
        <p class="text-xs text-muted"><a class="${linkClass}" href="https://maceng.my.id">maceng.my.id</a>${cv.archiveUrl ? ` / <a class="${linkClass}" href="${esc(cv.archiveUrl)}" target="_blank" rel="noopener noreferrer">Arsip Sertifikat</a>` : ''}</p>
      </header>
      <section class="space-y-3">
        <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Profil</h2>
        ${settings.about?.heading ? `<p class="text-sm font-medium text-ink">${esc(settings.about.heading)}</p>` : ''}
        <p class="text-sm leading-relaxed text-muted">${esc(cv.summary || settings.about?.summary || '')}</p>
        ${settings.about?.summary ? `<p class="text-sm leading-relaxed text-muted">${esc(settings.about.summary)}</p>` : ''}
        ${settings.about?.quote ? `<blockquote class="border-l border-accent pl-4 text-sm italic text-muted">${esc(settings.about.quote)}</blockquote>` : ''}
        <p class="text-sm leading-relaxed text-muted">Fokus kerja: antarmuka React, dashboard admin, REST API, serta optimasi metadata dan aksesibilitas. Bahasa yang dipakai di repositori publik: ${esc(asList(settings.techstack?.items).map((item) => item.label).join(', ') || 'JavaScript, TypeScript, Python, HTML')}.</p>
      </section>
      <section class="space-y-4">
        <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Keahlian Teknis</h2>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          ${skills
            .map(
              (group) => `<div class="border border-line p-4">
                <h3 class="text-xs uppercase font-medium leading-none tracking-tighter text-ink">${esc(group.group)}</h3>
                <ul class="mt-2 space-y-1 text-xs text-muted">${asList(group.items).map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
              </div>`,
            )
            .join('')}
        </div>
        <p class="text-sm leading-relaxed text-muted">${esc(TECH_SUMMARY)}</p>
      </section>
      <section class="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div class="space-y-3">
          <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Pengalaman</h2>
          <div class="space-y-2 border border-line p-4">
            <h3 class="text-sm font-medium text-ink">${esc(experience.role || '')}</h3>
            ${experience.period ? `<p class="text-xs text-quiet">${esc(experience.period)}</p>` : ''}
            ${experience.org ? `<p class="text-xs text-quiet">${esc(experience.org)}</p>` : ''}
            ${bullets.length ? `<ul class="space-y-1 text-xs leading-relaxed text-muted">${bullets.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>` : ''}
          </div>
        </div>
        <div class="space-y-3">
          <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Pendidikan</h2>
          <div class="space-y-2 border border-line p-4">
            <h3 class="text-sm font-medium text-ink">${esc(education.school || '')}</h3>
            ${education.status ? `<p class="text-xs text-quiet">${esc(education.status)}</p>` : ''}
            ${education.note ? `<p class="text-xs leading-relaxed text-muted">${esc(education.note)}</p>` : ''}
            <p class="border-t border-line-soft pt-2 text-xs text-muted">${certificates.length > 0 ? `${certificates.length} sertifikat kursus terdaftar di arsip portofolio.` : 'Belum ada sertifikat yang terdaftar.'}</p>
          </div>
        </div>
      </section>
      <section class="space-y-4">
        <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Proyek Pilihan</h2>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          ${normProjects
            .map((project) => {
              const slug = toSlug(project.Title)
              return `<article class="flex h-full flex-col gap-2 border border-line p-4">
                <h3 class="text-sm font-medium text-ink">${esc(project.Title)}</h3>
                ${project.Description ? `<p class="text-sm leading-relaxed text-muted">${esc(project.Description)}</p>` : ''}
                ${project.Impact ? `<p class="text-sm leading-relaxed text-muted"><strong class="text-ink">Dampak:</strong> ${esc(project.Impact)}</p>` : ''}
                ${project.TechStack.length ? `<p class="text-[11px] text-quiet">${esc(project.TechStack.slice(0, 5).join(', '))}</p>` : ''}
                ${slug ? `<p class="mt-auto text-xs"><a class="${linkClass}" href="/project/${slug}">Detail ${esc(project.Title)}</a></p>` : ''}
              </article>`
            })
            .join('')}
        </div>
      </section>
      <section class="space-y-3 border-t border-line pt-6">
        <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Cara Membaca Arsip Sertifikat</h2>
        ${
          cv.archiveUrl
            ? `<p class="text-sm leading-relaxed text-muted">Tautan atau tombol Arsip Sertifikat di bagian atas halaman membuka folder Google Drive berisi sertifikat kursus di tab baru. Gunakan tautan tersebut untuk melihat berkas asli atau mengunduhnya. Jumlah sertifikat yang tercatat di portofolio ditampilkan di bagian Pendidikan di atas.</p>
        <p class="text-sm leading-relaxed text-muted">Selain arsip Drive, sertifikat yang sudah diunggah lewat dashboard tampil di tab Sertifikat pada bagian portofolio halaman utama. Jika ada tautan arsip yang tidak dapat dibuka, sampaikan melalui email kontak agar dapat diperiksa.</p>`
            : `<p class="text-sm leading-relaxed text-muted">Arsip sertifikat eksternal belum ditautkan di halaman ini. Sertifikat yang sudah diunggah lewat dashboard tampil di tab Sertifikat pada bagian portofolio halaman utama, dan jumlahnya tercatat di bagian Pendidikan di atas.</p>`
        }
      </section>
      <section class="space-y-3 border-t border-line pt-6">
        <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Kontak</h2>
        <p class="text-sm leading-relaxed text-muted">Email: <a class="${linkClass}" href="mailto:${esc(email)}">${esc(email)}</a>. Portofolio: <a class="${linkClass}" href="/">${esc(SITE_URL.replace('https://', ''))}</a>.</p>
        <p class="text-sm leading-relaxed text-muted">Halaman ini dapat dicetak atau disimpan sebagai PDF melalui tombol Cetak / Simpan PDF.</p>
        ${socialLinksHtml(settings)}
        <div class="flex flex-wrap gap-3">
          <a class="${secondaryAction}" href="/">Kembali ke beranda</a>
          <a class="${primaryAction}" href="/#Contact">Hubungi saya</a>
        </div>
      </section>
      <section class="space-y-3 border-t border-line pt-6">
        ${relatedLinksList(CV_RELATED_LINKS, 'Tautan terkait')}
      </section>
    </div>
  </section>`

  return layout(settings, body)
}

export const renderProjectFallback = ({ project, settings = {}, projects = [] } = {}) => {
  const normalized = normalizeProject(project)
  const slug = toSlug(normalized.Title)
  const siteName = siteNameOf(settings)
  const others = normalizeProjects(projects).filter((item) => toSlug(item.Title) !== slug)
  const link = normalized.Link && /^https?:\/\//i.test(normalized.Link)
    ? `<a class="${primaryAction}" href="${esc(normalized.Link)}" target="_blank" rel="noopener noreferrer">Buka Demo</a>`
    : ''
  const github = normalized.Github && /^https?:\/\//i.test(normalized.Github)
    ? `<a class="${secondaryAction}" href="${esc(normalized.Github)}" target="_blank" rel="noopener noreferrer">GitHub</a>`
    : ''

  const body = `
  <section class="bg-surface px-[3%] py-10 text-ink lg:px-[14%]">
    <div class="space-y-10">
      <nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-2 text-xs uppercase tracking-tighter text-quiet">
        <a class="inline-flex min-h-11 items-center text-muted hover:text-ink" href="/">Beranda</a>
        <span aria-hidden="true">/</span>
        <a class="inline-flex min-h-11 items-center text-muted hover:text-ink" href="/#Portofolio">Portofolio</a>
        <span aria-hidden="true">/</span>
        <span class="text-muted">${esc(normalized.Title)}</span>
      </nav>
      <div class="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div class="space-y-6">
          <h1 class="text-3xl font-medium tracking-tighter text-ink md:text-[44px] md:leading-[1.05]">${esc(normalized.Title)}</h1>
          <div class="h-px w-16 bg-accent" aria-hidden="true"></div>
          ${normalized.Description ? `<p class="max-w-prose text-base leading-relaxed text-muted">${esc(normalized.Description)}</p>` : ''}
          <dl class="grid grid-cols-2 divide-x divide-line border border-line bg-surface">
            <div class="p-4"><dt class="text-xs uppercase tracking-tighter text-quiet">Total Teknologi</dt><dd class="mt-1 text-2xl font-medium text-ink">${normalized.TechStack.length}</dd></div>
            <div class="p-4"><dt class="text-xs uppercase tracking-tighter text-quiet">Fitur Utama</dt><dd class="mt-1 text-2xl font-medium text-ink">${normalized.Features.length}</dd></div>
          </dl>
          <div class="flex flex-wrap gap-3">${link}${github}<a class="${secondaryAction}" href="/#Contact">Hubungi saya</a></div>
          <div class="space-y-3">
            <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Teknologi yang Dipakai</h2>
            ${normalized.TechStack.length ? `<ul class="flex flex-wrap gap-2">${normalized.TechStack.map((tech) => `<li class="border border-line px-2.5 py-1 text-xs uppercase leading-none tracking-tighter text-muted">${esc(tech)}</li>`).join('')}</ul>` : '<p class="text-sm text-quiet">Belum ada teknologi yang dicatat.</p>'}
          </div>
        </div>
        <div class="space-y-8">
          ${normalized.Img ? `<img src="${esc(normalized.Img)}" alt="${esc(normalized.Title)}" width="1280" height="720" decoding="async" class="w-full border border-line object-cover" />` : ''}
          ${
            normalized.Problem || normalized.Role || normalized.Impact
              ? `<div class="space-y-4">
                  <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Konteks Proyek</h2>
                  <dl class="divide-y divide-line border border-line bg-surface">
                    ${normalized.Problem ? `<div class="space-y-2 p-5"><dt class="text-xs uppercase tracking-tighter text-quiet">Tantangan</dt><dd class="text-sm leading-relaxed text-muted">${esc(normalized.Problem)}</dd></div>` : ''}
                    ${normalized.Role ? `<div class="space-y-2 p-5"><dt class="text-xs uppercase tracking-tighter text-quiet">Peran Saya</dt><dd class="text-sm leading-relaxed text-muted">${esc(normalized.Role)}</dd></div>` : ''}
                    ${normalized.Impact ? `<div class="space-y-2 p-5"><dt class="text-xs uppercase tracking-tighter text-quiet">Hasil</dt><dd class="text-sm leading-relaxed text-muted">${esc(normalized.Impact)}</dd></div>` : ''}
                  </dl>
                </div>`
              : ''
          }
          <div class="space-y-3">
            <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Fitur Utama</h2>
            ${normalized.Features.length ? `<ul class="space-y-2 border border-line bg-surface p-5 text-sm leading-relaxed text-muted">${normalized.Features.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>` : '<p class="text-sm text-quiet">Belum ada fitur yang dicatat.</p>'}
          </div>
          <div class="space-y-3">
            <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Pendekatan Teknis</h2>
            <p class="text-sm leading-relaxed text-muted">Proyek ini dikerjakan melalui tahap diskusi kebutuhan, perancangan struktur halaman dan API, implementasi, pengujian, lalu rilis.${normalized.TechStack.length ? ` Teknologi yang tercatat dipakai: ${esc(normalized.TechStack.join(', '))}.` : ''}</p>
            ${
              normalized.TechStack.some((tech) => TECH_NOTES[tech])
                ? `<ul class="list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
                    ${normalized.TechStack.filter((tech) => TECH_NOTES[tech]).map((tech) => `<li><strong class="text-ink">${esc(tech)}</strong>: ${esc(TECH_NOTES[tech])}.</li>`).join('')}
                  </ul>`
                : ''
            }
          </div>
        </div>
      </div>
      <section class="space-y-3 border-t border-line pt-8">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Kualitas dan aksesibilitas</h2>
        <p class="text-sm leading-relaxed text-muted">Standar yang saya terapkan saat mengerjakan proyek ini:</p>
        <ul class="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
          ${HOME_STANDARDS.items.map((item) => `<li>${esc(item)}</li>`).join('')}
        </ul>
      </section>
      <section class="space-y-3 border-t border-line pt-8">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Hal yang bisa dipelajari atau dipakai ulang</h2>
        <p class="text-sm leading-relaxed text-muted">Proyek ${esc(normalized.Title)} dapat menjadi referensi bila Anda ingin membangun aplikasi dengan kebutuhan serupa. Bagian yang bisa dipakai ulang:</p>
        <ul class="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
          ${normalized.TechStack.length ? `<li>Susunan teknologi: ${esc(normalized.TechStack.join(', '))}. Peran tiap teknologi dijelaskan di bagian Pendekatan Teknis.</li>` : ''}
          ${normalized.Features.length ? '<li>Daftar fitur utama di halaman ini dapat dijadikan acuan ruang lingkup awal, lalu disesuaikan dengan kebutuhan Anda.</li>' : ''}
          <li>Alur kerja yang sama dapat diterapkan di proyek lain: diskusi kebutuhan, rancang struktur, implementasi, uji, lalu rilis.</li>
        </ul>
      </section>
      ${projectCtaSectionHtml()}
      ${
        others.length
          ? `<section class="space-y-3 border-t border-line pt-8">
              <h2 class="font-display text-xl font-bold tracking-tight2 text-ink">Proyek lainnya</h2>
              <ul class="space-y-2 text-sm">${others.map((item) => `<li><a class="${linkClass}" href="/project/${toSlug(item.Title)}">${esc(item.Title)}</a></li>`).join('')}</ul>
            </section>`
          : ''
      }
      <section class="space-y-3 border-t border-line pt-8">
        ${relatedLinksList(PROJECT_RELATED_LINKS, 'Tautan terkait')}
      </section>
      <p class="text-sm text-muted">Dibuat oleh <a class="${linkClass}" href="/about">${esc(siteName)}</a>, Front-End Web Developer. Lihat <a class="${linkClass}" href="/cv">CV</a> untuk pengalaman lengkap.</p>
    </div>
  </section>`

  return layout(settings, body)
}

export const renderPrivacyContent = ({ settings = {} } = {}) => {
  const siteName = siteNameOf(settings)
  const email = emailOf(settings)
  return `
  <section class="border-b border-line bg-surface px-[3%] py-16 text-ink lg:px-[14%]">
    <div class="max-w-3xl space-y-4">
      <p class="font-display text-xs font-extrabold uppercase leading-none tracking-tight2 text-quiet">Legal</p>
      <h1 class="font-display text-4xl font-black uppercase leading-heading tracking-tighter text-ink sm:text-5xl">Kebijakan Privasi</h1>
      <p class="text-sm text-quiet">Terakhir diperbarui: Desember 2026</p>
    </div>
  </section>
  <section class="bg-surface px-[3%] py-16 text-ink lg:px-[14%]">
    <div class="max-w-3xl space-y-8 text-base leading-relaxed text-muted">
      <p>Situs ${esc(siteName)} di maceng.my.id adalah portofolio pribadi. Kebijakan ini menjelaskan data apa yang dikumpulkan saat Anda memakai situs dan bagaimana data tersebut digunakan.</p>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Dasar pemrosesan dan persetujuan</h2>
        <p>Situs ini tidak memiliki pendaftaran akun publik dan tidak memproses transaksi pembayaran. Data yang Anda kirim melalui formulir kontak atau kolom komentar diproses atas persetujuan Anda saat mengirimkan data tersebut, untuk menjawab pesan, menampilkan komentar yang lolos moderasi, dan menjaga keamanan situs.</p>
        <p>Data teknis seperti alamat IP dan informasi permintaan diproses untuk membatasi permintaan berulang, memverifikasi keamanan, dan mencegah penyalahgunaan formulir maupun API. Jika Anda tidak ingin data Anda diproses, jangan kirimkan formulir kontak atau komentar. Anda tetap dapat membaca seluruh halaman publik situs tanpa mengirim data pribadi.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Data yang dikumpulkan</h2>
        <ul class="list-disc space-y-2 pl-5">
          <li>Data yang Anda kirim lewat formulir kontak: nama, alamat email, dan isi pesan.</li>
          <li>Data yang Anda kirim lewat fitur komentar: nama, isi komentar, dan foto profil bila tersedia.</li>
          <li>Data teknis seperti alamat IP dan informasi permintaan yang digunakan untuk rate limit, verifikasi keamanan, dan pencegahan penyalahgunaan.</li>
          <li>Token sesi admin yang disimpan di localStorage browser hanya setelah login dan dipakai untuk mengakses dashboard.</li>
          <li>Cache data publik seperti pengaturan situs, daftar proyek, dan sertifikat yang disimpan di localStorage browser untuk mempercepat tampilan.</li>
          <li>Situs ini tidak memasang cookie iklan. Statistik trafik agregat dikumpulkan oleh Cloudflare Web Analytics tanpa cookie.</li>
        </ul>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Cookie, localStorage, dan cara mengelolanya</h2>
        <p>Situs ini tidak memasang cookie iklan atau cookie pelacakan lintas situs. Cloudflare Web Analytics mengumpulkan statistik trafik agregat tanpa cookie. Penyimpanan lokal browser (localStorage) dipakai untuk menyimpan data berikut:</p>
        <ul class="list-disc space-y-2 pl-5">
          <li><code>maceng_token</code>: token sesi admin setelah login, dipakai untuk mengakses dashboard. Data ini dihapus saat Anda logout atau ketika server menolak token dengan status 401.</li>
          <li><code>site_settings</code>: salinan pengaturan situs publik seperti nama situs, kontak, dan teks bagian agar halaman tampil lebih cepat. Data ini diperbarui saat situs memuat pengaturan terbaru.</li>
          <li><code>projects</code> dan <code>certificates</code>: salinan daftar proyek dan sertifikat publik untuk cache tampilan. Data ini diperbarui saat daftar dari server berhasil dimuat.</li>
        </ul>
        <p>Anda dapat menghapus penyimpanan lokal kapan saja melalui pengaturan browser, misalnya menu data situs atau hapus data penjelajahan. Menghapus data ini tidak menghapus akun karena situs tidak memiliki akun publik. Jika Anda admin, Anda hanya perlu login ulang. Memblokir cookie atau penyimpanan lokal tidak menghalangi pembacaan halaman publik, tetapi halaman akan mengambil data dari server setiap kali dibuka. Cloudflare juga dapat menetapkan cookie teknis pada challenge keamanan atau pengelolaan bot di edge sesuai kebijakan Cloudflare.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Keamanan data</h2>
        <p>Situs menggunakan koneksi HTTPS, header keamanan browser, verifikasi Turnstile, dan rate limit untuk melindungi formulir kontak, komentar, serta API. Data hanya diakses oleh pemilik situs untuk keperluan moderasi dan operasional.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Cara data digunakan</h2>
        <ul class="list-disc space-y-2 pl-5">
          <li>Menjawab pesan yang Anda kirim melalui formulir kontak.</li>
          <li>Menampilkan komentar yang sudah dimoderasi dan disetujui.</li>
          <li>Membatasi spam, permintaan berulang, dan penyalahgunaan API.</li>
          <li>Menjaga keamanan situs dan dashboard admin.</li>
        </ul>
        <p>Data tidak dijual atau digunakan untuk iklan.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Layanan pihak ketiga</h2>
        <ul class="list-disc space-y-2 pl-5">
          <li>Cloudflare untuk hosting, basis data D1, penyimpanan gambar R2, dan verifikasi Turnstile. Permintaan dan challenge Turnstile diproses oleh Cloudflare.</li>
          <li>Cloudflare Web Analytics untuk statistik trafik agregat tanpa cookie.</li>
          <li>FormSubmit untuk mengirim isi formulir kontak ke email tujuan.</li>
          <li>Discord webhook sebagai cadangan notifikasi bila email formulir gagal terkirim.</li>
        </ul>
        <p>Layanan pihak ketiga memproses data sesuai kebijakan privasi masing-masing. Saya tidak mengendalikan penyimpanan data di layanan tersebut.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Masa retensi data</h2>
        <ul class="list-disc space-y-2 pl-5">
          <li>Komentar yang disetujui disimpan di basis data situs selama ditampilkan dan dapat dihapus saat moderasi atau atas permintaan Anda.</li>
          <li>Komentar yang ditolak atau ditandai sebagai spam tidak ditampilkan ke publik dan dapat dihapus dari basis data.</li>
          <li>Pesan kontak dikirim ke kotak masuk email tujuan dan disimpan selama diperlukan untuk menjawab pertanyaan atau menyimpan riwayat komunikasi.</li>
          <li>Catatan rate limit berisi penghitung permintaan dan waktu reset di basis data. Data ini dipakai untuk membatasi permintaan berulang dan tidak dipakai untuk membuat profil pengguna.</li>
          <li>Data teknis di log layanan Cloudflare diproses oleh Cloudflare sesuai kebijakan privasi Cloudflare dan masa simpannya.</li>
          <li>Cache localStorage di browser Anda tetap tersimpan sampai Anda menghapusnya atau browser membersihkannya.</li>
        </ul>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Permintaan akses, koreksi, atau penghapusan</h2>
        <p>Untuk meminta akses, koreksi, atau penghapusan data yang Anda kirim, kirim email ke <a class="${linkClass}" href="mailto:${esc(email)}">${esc(email)}</a> dengan subjek Permintaan Data Pribadi. Sertakan nama atau alamat email yang Anda pakai saat mengirim pesan atau komentar, serta isi pesan atau tautan komentar yang dimaksud agar data yang dicari mudah ditemukan. Saya akan memeriksa permintaan dan menanggapi melalui email yang sama.</p>
        <p>Untuk komentar yang sudah tampil di halaman publik, Anda dapat meminta penghapusan melalui email tersebut. Data yang tersimpan di browser Anda dapat dihapus sendiri melalui pengaturan browser tanpa perlu menghubungi saya.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Kontak privasi</h2>
        <p>Pertanyaan tentang kebijakan privasi, cara data diproses, atau permintaan terkait data dapat dikirim ke <a class="${linkClass}" href="mailto:${esc(email)}">${esc(email)}</a>. Situs ini dikelola oleh ${esc(siteName)} sebagai portofolio pribadi.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Perubahan kebijakan</h2>
        <p>Kebijakan ini dapat diperbarui seiring perubahan fitur situs. Tanggal pembaruan tercantum di bagian atas halaman. Versi terbaru selalu tersedia di halaman ini.</p>
      </div>
      <div class="space-y-3 border-t border-line pt-6">
        ${relatedLinksList(PRIVACY_RELATED_LINKS)}
      </div>
      <div class="flex flex-wrap gap-3">
        <a class="${secondaryAction}" href="/">Kembali ke beranda</a>
        <a class="${secondaryAction}" href="/terms-of-service">Syarat dan Ketentuan</a>
      </div>
    </div>
  </section>`
}

export const renderPrivacyFallback = (options = {}) =>
  layout(options.settings || {}, renderPrivacyContent(options))

export const renderTermsContent = ({ settings = {} } = {}) => {
  const siteName = siteNameOf(settings)
  const email = emailOf(settings)
  return `
  <section class="border-b border-line bg-surface px-[3%] py-16 text-ink lg:px-[14%]">
    <div class="max-w-3xl space-y-4">
      <p class="font-display text-xs font-extrabold uppercase leading-none tracking-tight2 text-quiet">Legal</p>
      <h1 class="font-display text-4xl font-black uppercase leading-heading tracking-tighter text-ink sm:text-5xl">Syarat dan Ketentuan</h1>
      <p class="text-sm text-quiet">Terakhir diperbarui: Desember 2026</p>
    </div>
  </section>
  <section class="bg-surface px-[3%] py-16 text-ink lg:px-[14%]">
    <div class="max-w-3xl space-y-8 text-base leading-relaxed text-muted">
      <p>Dengan mengakses situs ${esc(siteName)} di maceng.my.id, Anda menyetujui syarat dan ketentuan berikut. Situs ini adalah portofolio pribadi dan tidak menyediakan transaksi pembayaran.</p>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Konten dan kekayaan intelektual</h2>
        <p>Kecuali dinyatakan lain, teks, gambar, kode antarmuka, dan desain situs ini milik ${esc(siteName)}. Anda boleh membaca dan membagikan tautan halaman untuk keperluan rujukan. Anda tidak boleh menyalin seluruh situs atau mengklaim karya orang lain sebagai milik Anda.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Akses dan ketersediaan situs</h2>
        <p>Situs ini disediakan untuk keperluan portofolio dan dapat berubah sewaktu-waktu. Saya dapat menambah, mengubah, atau menghapus halaman, proyek, dan fitur tanpa pemberitahuan sebelumnya. Saya tidak menjamin situs selalu tersedia tanpa gangguan karena pemeliharaan, pembaruan, atau gangguan layanan pihak ketiga dapat membuat situs sementara tidak dapat diakses.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Penggunaan yang diperbolehkan</h2>
        <ul class="list-disc space-y-2 pl-5">
          <li>Melihat portofolio, CV, dan informasi kontak untuk keperluan rekrutmen, kolaborasi, atau diskusi proyek.</li>
          <li>Mengirim pesan atau komentar yang relevan dan tidak melanggar hukum.</li>
          <li>Tidak melakukan spam, serangan otomatis, pengujian beban tanpa izin, atau upaya mengakses area admin tanpa hak.</li>
        </ul>
        <p>Anda bertanggung jawab atas isi pesan atau komentar yang dikirim melalui situs ini. Jangan mencantumkan data pribadi orang lain tanpa izin dan jangan mengirim konten yang menyesatkan, mengancam, atau melanggar hak cipta pihak lain.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Data dan privasi</h2>
        <p>Pengelolaan data pribadi dijelaskan secara terpisah di halaman <a class="${linkClass}" href="/privacy-policy">Kebijakan Privasi</a>. Dengan mengirim pesan melalui formulir kontak atau kolom komentar, Anda memahami bahwa data yang dikirim diproses sesuai kebijakan tersebut. Jangan mengirim informasi rahasia atau data sensitif melalui formulir karena pesan diteruskan ke email tujuan dan dapat disimpan di kotak masuk.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Komentar pengunjung</h2>
        <p>Komentar dikirim melalui moderasi sebelum ditampilkan. Saya dapat menyunting atau menghapus komentar yang mengandung spam, tautan berbahaya, ujaran kebencian, atau data pribadi orang lain. Komentar yang dikirim tidak otomatis diterbitkan.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Tautan eksternal</h2>
        <p>Situs ini dapat memuat tautan ke layanan pihak ketiga seperti GitHub, Discord, atau penyimpanan arsip. Saya tidak mengendalikan konten atau kebijakan privasi layanan tersebut. Kunjungi tautan eksternal dengan penilaian Anda sendiri.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Penafian dan batasan tanggung jawab</h2>
        <p>Informasi di situs ini disediakan apa adanya untuk keperluan portofolio. Saya berupaya menjaga informasi tetap akurat, tetapi tidak menjamin situs bebas dari kesalahan atau gangguan. Sejauh diizinkan hukum yang berlaku, saya tidak bertanggung jawab atas kerugian tidak langsung yang timbul dari penggunaan situs atau tautan eksternal.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Hukum yang berlaku</h2>
        <p>Syarat dan ketentuan ini ditafsirkan sesuai hukum yang berlaku di Indonesia. Jika ada perbedaan penafsiran atau kendala terkait situs, Anda dapat menghubungi saya terlebih dahulu melalui email agar masalah dapat diselesaikan dengan diskusi.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Perubahan dan kontak</h2>
        <p>Syarat ini dapat diperbarui sewaktu-waktu. Versi terbaru selalu tersedia di halaman ini. Dengan tetap memakai situs setelah pembaruan, Anda dianggap menerima versi terbaru dari syarat ini. Untuk pertanyaan tentang syarat dan ketentuan, hubungi <a class="${linkClass}" href="mailto:${esc(email)}">${esc(email)}</a>.</p>
      </div>
      <div class="space-y-3 border-t border-line pt-6">
        ${relatedLinksList(TERMS_RELATED_LINKS)}
      </div>
      <div class="flex flex-wrap gap-3">
        <a class="${secondaryAction}" href="/">Kembali ke beranda</a>
        <a class="${secondaryAction}" href="/privacy-policy">Kebijakan Privasi</a>
      </div>
    </div>
  </section>`
}

export const renderTermsFallback = (options = {}) =>
  layout(options.settings || {}, renderTermsContent(options))

export const renderNotFoundFallback = ({ settings = {}, projectMissing = false } = {}) => {
  const body = `
  <section class="bg-surface px-[3%] py-24 text-ink lg:px-[14%]">
    <div class="max-w-2xl space-y-5 border border-line bg-surface-deep p-8">
      <p class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Error 404</p>
      <h1 class="font-display text-3xl font-bold tracking-tight2 text-ink sm:text-4xl">${projectMissing ? 'Proyek tidak ditemukan' : 'Halaman tidak ditemukan'}</h1>
      <p class="text-base leading-relaxed text-muted">${projectMissing ? 'Tautan proyek tidak cocok dengan proyek yang sudah dipublikasikan. Periksa kembali alamatnya atau lihat daftar proyek di halaman utama.' : 'Halaman yang Anda cari mungkin sudah dipindahkan, dihapus, atau tidak pernah ada.'}</p>
      <div class="flex flex-wrap gap-3">
        <a class="${primaryAction}" href="/">Kembali ke Beranda</a>
        <a class="${secondaryAction}" href="/#Portofolio">Lihat Portofolio</a>
        <a class="${secondaryAction}" href="/cv">Lihat CV</a>
      </div>
    </div>
  </section>`
  return layout(settings, body)
}
