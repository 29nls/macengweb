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
  'inline-flex min-h-11 items-center justify-center rounded-full border border-line-control px-5 text-sm font-medium text-muted transition-colors duration-200 hover:border-ink/70 hover:text-ink'

const linkClass = 'text-accent underline decoration-accent/40 underline-offset-4 hover:text-accentbright'

const relatedLinkClass = `inline-flex min-h-11 min-w-11 items-center justify-center ${linkClass}`

const PRIVACY_RELATED_LINKS = [
  ['/about', 'About Maceng'],
  ['/cv', 'CV and experience'],
  ['/#Portofolio', 'Project portfolio'],
  ['/#Contact', 'Contact'],
  ['/terms-of-service', 'Terms of Service'],
  ['/', 'Home'],
]

const TERMS_RELATED_LINKS = [
  ['/privacy-policy', 'Privacy Policy'],
  ['/about', 'About Maceng'],
  ['/cv', 'CV and experience'],
  ['/#Portofolio', 'Project portfolio'],
  ['/#Contact', 'Contact'],
  ['/', 'Home'],
]

const ABOUT_RELATED_LINKS = [
  ['/cv', 'CV and experience'],
  ['/privacy-policy', 'Privacy Policy'],
  ['/terms-of-service', 'Terms of Service'],
  ['/#Portofolio', 'Project portfolio'],
  ['/#FAQ', 'Frequently asked questions'],
  ['/#Contact', 'Contact'],
]

const CV_RELATED_LINKS = [
  ['/about', 'About Maceng'],
  ['/#Portofolio', 'Project portfolio'],
  ['/#Contact', 'Contact'],
  ['/privacy-policy', 'Privacy Policy'],
  ['/terms-of-service', 'Terms of Service'],
  ['/', 'Home'],
]

const PROJECT_RELATED_LINKS = [
  ['/#Portofolio', 'Project portfolio'],
  ['/about', 'About Maceng'],
  ['/cv', 'CV and experience'],
  ['/#Contact', 'Contact Me'],
  ['/', 'Home'],
]

const relatedLinksList = (links, heading = 'Related pages') => `
  <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">${esc(heading)}</h2>
  <ul class="flex flex-wrap gap-x-5 gap-y-1 text-sm">
    ${links.map(([href, label]) => `<li><a class="${relatedLinkClass}" href="${esc(href)}">${esc(label)}</a></li>`).join('\n    ')}
  </ul>`

const headerHtml = (settings) => {
  const siteName = siteNameOf(settings)
  const links = [
    ['/', 'Home'],
    ['/about', 'About'],
    ['/#Portofolio', 'Portfolio'],
    ['/cv', 'CV'],
    ['/#FAQ', 'FAQ'],
    ['/#Contact', 'Contact'],
  ]
  return `
  <a class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:inline-flex focus:min-h-11 focus:items-center focus:border focus:border-accent focus:bg-surface-deep focus:px-4 focus:py-2 focus:text-sm focus:text-ink" href="#main-content">Skip to main content</a>
  <header class="border-b border-line-soft bg-surface-deep px-[3%] lg:px-[14%]">
    <div class="flex min-h-14 flex-wrap items-center justify-between gap-2 py-2">
      <a href="/" class="inline-flex min-h-11 items-center font-display text-base font-bold tracking-tight2 text-ink">${esc(siteName)}</a>
      <nav aria-label="Main navigation" class="flex flex-wrap items-center gap-x-4 gap-y-1">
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
    ['/', 'Home'],
    ['/about', 'About'],
    ['/cv', 'CV'],
    ['/#Portofolio', 'Portfolio'],
    ['/#Contact', 'Contact'],
    ['/privacy-policy', 'Privacy Policy'],
    ['/terms-of-service', 'Terms of Service'],
    ['/sitemap.xml', 'Sitemap'],
  ]
  return `
  <footer class="border-t border-line bg-surface px-[3%] py-10 lg:px-[14%]">
    <p class="font-display text-[clamp(2.6rem,9vw,8rem)] font-black uppercase leading-[0.9] tracking-tighter text-ink">${esc(siteName)}</p>
    <div class="mt-6 flex flex-col gap-4 border-t border-line pt-6">
      <nav aria-label="Footer navigation" class="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        ${links.map(([href, label]) => `<a class="inline-flex min-h-11 min-w-11 items-center justify-center text-muted transition-colors duration-200 hover:text-ink" href="${href}">${label}</a>`).join('\n        ')}
      </nav>
      ${socialLinksHtml(settings)}
      <p class="text-xs text-quiet">&copy; ${year} ${esc(siteName)}. All rights reserved.</p>
    </div>
  </footer>`
}

const layout = (settings, body) =>
  `${headerHtml(settings)}<main id="main-content" tabindex="-1" class="bg-surface">${body}</main>${footerHtml(settings, new Date().getFullYear())}`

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
    `${sectionHeading('About', about.heading || `About ${siteName}`)}
    <div class="grid gap-10 lg:grid-cols-2 lg:items-start">
      <div class="space-y-5">
        ${about.summary ? `<p class="max-w-xl text-base leading-relaxed text-muted">${esc(about.summary)}</p>` : ''}
        ${about.quote ? `<blockquote class="border-l border-accent pl-4 text-sm italic text-muted">${esc(about.quote)}</blockquote>` : ''}
        <div class="flex flex-wrap gap-3">
          <a class="${primaryAction}" href="/cv">View &amp; Download CV</a>
          <a class="${secondaryAction}" href="/about">About Me</a>
          <a class="${secondaryAction}" href="#Portofolio">View Projects</a>
        </div>
      </div>
      ${
        about.photoUrl
          ? `<div class="flex justify-start lg:justify-end"><img src="${esc(about.photoUrl)}" alt="Profile photo of ${esc(siteName)}" width="640" height="640" loading="lazy" decoding="async" class="h-80 w-72 border border-line bg-surface-deep object-cover" /></div>`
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
    ? `<p class="text-sm leading-relaxed text-muted">Primary languages in the public GitHub repositories of ${esc(settings?.techstack?.user || '29nls')}: ${techItems
        .map((item) => `${esc(item.label)} (${Number(item.repos) || 0} repositories)`)
        .join(', ')}.</p>`
    : ''
  return sectionShell(
    'Keahlian',
    `${sectionHeading('Skills', 'Technologies I use')}
    ${repoHtml}
    <div class="grid gap-4 sm:grid-cols-3">${groupHtml}</div>`,
  )
}

const projectMetaHtml = (project) => {
  const points = [
    project.Problem ? `<p class="text-sm leading-relaxed text-muted"><strong class="text-ink">Challenge:</strong> ${esc(project.Problem)}</p>` : '',
    project.Role ? `<p class="text-sm leading-relaxed text-muted"><strong class="text-ink">Role:</strong> ${esc(project.Role)}</p>` : '',
    project.Impact ? `<p class="text-sm leading-relaxed text-muted"><strong class="text-ink">Outcome:</strong> ${esc(project.Impact)}</p>` : '',
  ].filter(Boolean)
  const features = project.Features.length
    ? `<ul class="space-y-1 text-sm leading-relaxed text-muted">${project.Features.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`
    : ''
  const tech = project.TechStack.length
    ? `<p class="text-xs uppercase tracking-tighter text-quiet">Technologies: ${esc(project.TechStack.join(', '))}</p>`
    : ''
  const link = project.Link && /^https?:\/\//i.test(project.Link)
    ? `<p class="text-sm"><a class="${linkClass}" href="${esc(project.Link)}" target="_blank" rel="noopener noreferrer">Open demo: ${esc(project.Title)}</a></p>`
    : ''
  return `${points.join('')}${features ? `<div><p class="mb-1 text-sm font-medium text-ink">Key features</p>${features}</div>` : ''}${tech}${link}`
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
        <p class="text-sm"><a class="${linkClass}" href="${url}">View project details: ${esc(project.Title)}</a></p>
      </article>`
    })
    .join('')
  const body = cards || '<p class="text-sm leading-relaxed text-muted">Published projects will appear on this page.</p>'
  return sectionShell(
    'Portofolio',
    `${sectionHeading('Work', showcase.heading || 'Portfolio')}
    ${showcase.subheading ? `<p class="max-w-2xl text-base leading-relaxed text-muted">${esc(showcase.subheading)}</p>` : ''}
    <div class="space-y-6">${body}</div>`,
  )
}

const certificatesNoteHtml = (certificates) => {
  const count = Array.isArray(certificates) ? certificates.length : 0
  return `<p class="text-sm leading-relaxed text-muted">${count > 0 ? `${count} course certificates are recorded in the portfolio archive.` : 'Certificates added through the dashboard will appear in the portfolio archive.'} <a class="${linkClass}" href="/cv">View CV and Certificate Archive</a>.</p>`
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
          <a class="${primaryAction}" href="/#Contact">Contact Me</a>
          <a class="${secondaryAction}" href="/cv">View CV</a>
          <a class="${secondaryAction}" href="/about">About Me</a>
        </div>
      </section>`

const faqSectionHtml = () => sectionShell(
  'FAQ',
  `${sectionHeading('FAQ', 'Frequently asked questions')}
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
    `${sectionHeading('Comments', 'Visitor comments')}
    <ul class="space-y-4">
      ${list
        .map(
          (comment) => `<li class="border border-line bg-surface-deep p-5">
            <p class="text-sm font-medium text-ink">${esc(comment.user_name || 'Visitor')}</p>
            <p class="mt-2 text-base leading-relaxed text-muted">${esc(comment.content)}</p>
            ${comment.admin_reply ? `<p class="mt-3 border-l border-accent pl-3 text-sm leading-relaxed text-muted">Admin reply: ${esc(comment.admin_reply)}</p>` : ''}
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
    `${sectionHeading('Contact', 'Contact me')}
    <p class="max-w-2xl text-base leading-relaxed text-muted">Have a question, a project idea, or want to discuss something? Send a message through the form below or email <a class="${linkClass}" href="mailto:${esc(email)}">${esc(email)}</a> directly. I usually reply by email.</p>
    <div class="grid gap-8 lg:grid-cols-2">
      <form action="mailto:${esc(email)}" method="post" enctype="text/plain" class="space-y-5 border border-line bg-surface-deep p-6">
        <div class="space-y-2">
          <label for="contact-name" class="block text-sm font-medium text-muted">Name</label>
          <input id="contact-name" name="name" type="text" autocomplete="name" placeholder="Your name" required class="w-full border border-line-control bg-surface-deep px-4 py-3 text-sm text-ink" />
        </div>
        <div class="space-y-2">
          <label for="contact-email" class="block text-sm font-medium text-muted">Email</label>
          <input id="contact-email" name="email" type="email" autocomplete="email" placeholder="Your email" required class="w-full border border-line-control bg-surface-deep px-4 py-3 text-sm text-ink" />
        </div>
        <div class="space-y-2">
          <label for="contact-message" class="block text-sm font-medium text-muted">Message</label>
          <textarea id="contact-message" name="message" rows="5" placeholder="Tell me about your needs or question" required class="w-full border border-line-control bg-surface-deep px-4 py-3 text-sm text-ink"></textarea>
        </div>
        <button type="submit" class="${primaryAction} w-full">Send Message</button>
        <p class="text-xs leading-relaxed text-quiet">This form opens your email app. In the interactive version, messages are sent through the site API with Turnstile verification and rate limiting.</p>
      </form>
      <div class="space-y-4 border border-line bg-surface-deep p-6">
        <h3 class="text-base font-semibold text-ink">Contact and links</h3>
        ${socialLinksHtml(settings)}
        <p class="text-sm leading-relaxed text-muted">Location: Indonesia. Response time may vary depending on class and project schedules.</p>
        <div class="flex flex-wrap gap-3">
          <a class="${secondaryAction}" href="/cv">View CV</a>
          <a class="${secondaryAction}" href="/#Portofolio">View Portfolio</a>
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
        <p class="max-w-xl text-lg leading-snug text-ink sm:text-xl">${esc(hero.tagline || 'I build clear, fast, and accessible web interfaces with React and Cloudflare.')}</p>
        <p class="max-w-xl text-base leading-relaxed text-muted">I am ${esc(siteName)}, an Informatics Engineering student focused on Front-End development. I build React interfaces, admin dashboards, and edge APIs on Cloudflare Workers for portfolios, small businesses, and collaborative projects.</p>
        ${techStack.length ? `<ul class="flex flex-wrap gap-2">${techStack.map((tech) => `<li class="inline-flex items-center rounded-chip border border-line px-3 py-1 text-xs uppercase leading-none tracking-tighter text-muted">${esc(tech)}</li>`).join('')}</ul>` : ''}
        <div class="flex flex-wrap gap-3">
          <a class="${primaryAction}" href="#Portofolio">View Portfolio</a>
          <a class="${secondaryAction}" href="#Contact">Contact Me</a>
          <a class="${secondaryAction}" href="/cv">View &amp; Download CV</a>
        </div>
      </div>
      <img src="/portfolio-cv-preview.webp" alt="Preview of the ${esc(siteName)} CV page" width="900" height="900" loading="eager" fetchpriority="high" decoding="async" class="w-full border border-line bg-surface-deep object-cover" />
    </div>
  </section>
  ${aboutSectionHtml(settings)}
  ${servicesSectionHtml()}
  ${skillsSectionHtml(settings)}
  ${projectsSectionHtml(settings, normProjects)}
  ${sectionShell('Sertifikat', `${sectionHeading('Certificates', 'Certificate archive')}${certificatesNoteHtml(certificates)}`)}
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
      <p class="font-display text-xs font-extrabold uppercase leading-none tracking-tight2 text-quiet">About</p>
      <h1 class="max-w-3xl font-display text-4xl font-black uppercase leading-heading tracking-tighter text-ink sm:text-5xl">About ${esc(siteName)}</h1>
      <p class="max-w-2xl text-base leading-relaxed text-muted">${esc(about.summary || `This page explains who ${siteName} is, technical skills, experience, and how to get in touch.`)}</p>
    </div>
  </section>
  ${aboutSectionHtml(settings)}
  <section class="border-t border-line bg-surface px-[3%] py-16 text-ink lg:px-[14%]">
    <div class="grid gap-8 lg:grid-cols-2">
      <div class="space-y-4 border border-line bg-surface-deep p-6">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Background and experience</h2>
        ${experience.role ? `<p class="text-base font-medium text-ink">${esc(experience.role)}${experience.period ? `, ${esc(experience.period)}` : ''}</p>` : ''}
        ${experience.org ? `<p class="text-sm text-quiet">${esc(experience.org)}</p>` : ''}
        ${bullets.length ? `<ul class="space-y-2 text-base leading-relaxed text-muted">${bullets.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>` : ''}
        ${cv.summary ? `<p class="text-base leading-relaxed text-muted">${esc(cv.summary)}</p>` : ''}
      </div>
      <div class="space-y-4 border border-line bg-surface-deep p-6">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Education and certifications</h2>
        ${education.school ? `<p class="text-base font-medium text-ink">${esc(education.school)}${education.status ? `, ${esc(education.status)}` : ''}</p>` : ''}
        ${education.note ? `<p class="text-base leading-relaxed text-muted">${esc(education.note)}</p>` : ''}
        <p class="text-base leading-relaxed text-muted">${certificates.length > 0 ? `${certificates.length} course certificates recorded in the portfolio archive.` : 'Certificates added through the dashboard will appear in the portfolio archive.'}</p>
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
          <p class="mt-1 text-sm text-muted">Front-End Web Developer, Informatics Engineering</p>
        </div>
        <p class="text-xs text-muted"><a class="${linkClass}" href="https://maceng.my.id">maceng.my.id</a>${cv.archiveUrl ? ` / <a class="${linkClass}" href="${esc(cv.archiveUrl)}" target="_blank" rel="noopener noreferrer">Certificate Archive</a>` : ''}</p>
      </header>
      <section class="space-y-3">
        <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Profile</h2>
        ${settings.about?.heading ? `<p class="text-sm font-medium text-ink">${esc(settings.about.heading)}</p>` : ''}
        <p class="text-sm leading-relaxed text-muted">${esc(cv.summary || settings.about?.summary || '')}</p>
        ${settings.about?.summary ? `<p class="text-sm leading-relaxed text-muted">${esc(settings.about.summary)}</p>` : ''}
        ${settings.about?.quote ? `<blockquote class="border-l border-accent pl-4 text-sm italic text-muted">${esc(settings.about.quote)}</blockquote>` : ''}
        <p class="text-sm leading-relaxed text-muted">Focus: React interfaces, admin dashboards, REST APIs, and metadata and accessibility optimization. Languages used in public repositories: ${esc(asList(settings.techstack?.items).map((item) => item.label).join(', ') || 'JavaScript, TypeScript, Python, HTML')}.</p>
      </section>
      <section class="space-y-4">
        <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Technical Skills</h2>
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
          <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Experience</h2>
          <div class="space-y-2 border border-line p-4">
            <h3 class="text-sm font-medium text-ink">${esc(experience.role || '')}</h3>
            ${experience.period ? `<p class="text-xs text-quiet">${esc(experience.period)}</p>` : ''}
            ${experience.org ? `<p class="text-xs text-quiet">${esc(experience.org)}</p>` : ''}
            ${bullets.length ? `<ul class="space-y-1 text-xs leading-relaxed text-muted">${bullets.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>` : ''}
          </div>
        </div>
        <div class="space-y-3">
          <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Education</h2>
          <div class="space-y-2 border border-line p-4">
            <h3 class="text-sm font-medium text-ink">${esc(education.school || '')}</h3>
            ${education.status ? `<p class="text-xs text-quiet">${esc(education.status)}</p>` : ''}
            ${education.note ? `<p class="text-xs leading-relaxed text-muted">${esc(education.note)}</p>` : ''}
            <p class="border-t border-line-soft pt-2 text-xs text-muted">${certificates.length > 0 ? `${certificates.length} course certificates registered in the portfolio archive.` : 'No certificates registered yet.'}</p>
          </div>
        </div>
      </section>
      <section class="space-y-4">
        <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Selected Projects</h2>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          ${normProjects
            .map((project) => {
              const slug = toSlug(project.Title)
              return `<article class="flex h-full flex-col gap-2 border border-line p-4">
                <h3 class="text-sm font-medium text-ink">${esc(project.Title)}</h3>
                ${project.Description ? `<p class="text-sm leading-relaxed text-muted">${esc(project.Description)}</p>` : ''}
                ${project.Impact ? `<p class="text-sm leading-relaxed text-muted"><strong class="text-ink">Impact:</strong> ${esc(project.Impact)}</p>` : ''}
                ${project.TechStack.length ? `<p class="text-[11px] text-quiet">${esc(project.TechStack.slice(0, 5).join(', '))}</p>` : ''}
                ${slug ? `<p class="mt-auto text-xs"><a class="${linkClass}" href="/project/${slug}">View details: ${esc(project.Title)}</a></p>` : ''}
              </article>`
            })
            .join('')}
        </div>
      </section>
      <section class="space-y-3 border-t border-line pt-6">
        <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">How to Read the Certificate Archive</h2>
        ${
          cv.archiveUrl
            ? `<p class="text-sm leading-relaxed text-muted">The Certificate Archive link or button at the top of this page opens a Google Drive folder of course certificates in a new tab. Use that link to view the original files or download them. The number of certificates recorded in the portfolio is shown in the Education section above.</p>
        <p class="text-sm leading-relaxed text-muted">Besides the Drive archive, certificates uploaded through the dashboard appear in the Certificates tab of the portfolio section on the home page. If an archive link cannot be opened, report it by email so it can be checked.</p>`
            : `<p class="text-sm leading-relaxed text-muted">No external certificate archive is linked on this page. Certificates uploaded through the dashboard appear in the Certificates tab of the portfolio section on the home page, and the count is shown in the Education section above.</p>`
        }
      </section>
      <section class="space-y-3 border-t border-line pt-6">
        <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Contact</h2>
        <p class="text-sm leading-relaxed text-muted">Email: <a class="${linkClass}" href="mailto:${esc(email)}">${esc(email)}</a>. Portfolio: <a class="${linkClass}" href="/">${esc(SITE_URL.replace('https://', ''))}</a>.</p>
        <p class="text-sm leading-relaxed text-muted">This page can be printed or saved as PDF using the Print / Save PDF button.</p>
        ${socialLinksHtml(settings)}
        <div class="flex flex-wrap gap-3">
          <a class="${secondaryAction}" href="/">Back to Home</a>
          <a class="${primaryAction}" href="/#Contact">Contact Me</a>
        </div>
      </section>
      <section class="space-y-3 border-t border-line pt-6">
        ${relatedLinksList(CV_RELATED_LINKS, 'Related links')}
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
    ? `<a class="${primaryAction}" href="${esc(normalized.Link)}" target="_blank" rel="noopener noreferrer">Open Demo</a>`
    : ''
  const github = normalized.Github && /^https?:\/\//i.test(normalized.Github)
    ? `<a class="${secondaryAction}" href="${esc(normalized.Github)}" target="_blank" rel="noopener noreferrer">GitHub</a>`
    : ''

  const body = `
  <section class="bg-surface px-[3%] py-10 text-ink lg:px-[14%]">
    <div class="space-y-10">
      <nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-2 text-xs uppercase tracking-tighter text-quiet">
        <a class="inline-flex min-h-11 items-center text-muted hover:text-ink" href="/">Home</a>
        <span aria-hidden="true">/</span>
        <a class="inline-flex min-h-11 items-center text-muted hover:text-ink" href="/#Portofolio">Portfolio</a>
        <span aria-hidden="true">/</span>
        <span class="text-muted">${esc(normalized.Title)}</span>
      </nav>
      <div class="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div class="space-y-6">
          <h1 class="text-3xl font-medium tracking-tighter text-ink md:text-[44px] md:leading-[1.05]">${esc(normalized.Title)}</h1>
          <div class="h-px w-16 bg-accent" aria-hidden="true"></div>
          ${normalized.Description ? `<p class="max-w-prose text-base leading-relaxed text-muted">${esc(normalized.Description)}</p>` : ''}
          <dl class="grid grid-cols-2 divide-x divide-line border border-line bg-surface">
            <div class="p-4"><dt class="text-xs uppercase tracking-tighter text-quiet">Total Technologies</dt><dd class="mt-1 text-2xl font-medium text-ink">${normalized.TechStack.length}</dd></div>
            <div class="p-4"><dt class="text-xs uppercase tracking-tighter text-quiet">Key Features</dt><dd class="mt-1 text-2xl font-medium text-ink">${normalized.Features.length}</dd></div>
          </dl>
          <div class="flex flex-wrap gap-3">${link}${github}<a class="${secondaryAction}" href="/#Contact">Contact Me</a></div>
          <div class="space-y-3">
            <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Technologies Used</h2>
            ${normalized.TechStack.length ? `<ul class="flex flex-wrap gap-2">${normalized.TechStack.map((tech) => `<li class="border border-line px-2.5 py-1 text-xs uppercase leading-none tracking-tighter text-muted">${esc(tech)}</li>`).join('')}</ul>` : '<p class="text-sm text-quiet">No technologies recorded yet.</p>'}
          </div>
        </div>
        <div class="space-y-8">
          ${normalized.Img ? `<img src="${esc(normalized.Img)}" alt="${esc(normalized.Title)}" width="1280" height="720" decoding="async" class="w-full border border-line object-cover" />` : ''}
          ${
            normalized.Problem || normalized.Role || normalized.Impact
              ? `<div class="space-y-4">
                  <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Project Context</h2>
                  <dl class="divide-y divide-line border border-line bg-surface">
                    ${normalized.Problem ? `<div class="space-y-2 p-5"><dt class="text-xs uppercase tracking-tighter text-quiet">Challenge</dt><dd class="text-sm leading-relaxed text-muted">${esc(normalized.Problem)}</dd></div>` : ''}
                    ${normalized.Role ? `<div class="space-y-2 p-5"><dt class="text-xs uppercase tracking-tighter text-quiet">My Role</dt><dd class="text-sm leading-relaxed text-muted">${esc(normalized.Role)}</dd></div>` : ''}
                    ${normalized.Impact ? `<div class="space-y-2 p-5"><dt class="text-xs uppercase tracking-tighter text-quiet">Outcome</dt><dd class="text-sm leading-relaxed text-muted">${esc(normalized.Impact)}</dd></div>` : ''}
                  </dl>
                </div>`
              : ''
          }
          <div class="space-y-3">
            <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Key Features</h2>
            ${normalized.Features.length ? `<ul class="space-y-2 border border-line bg-surface p-5 text-sm leading-relaxed text-muted">${normalized.Features.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>` : '<p class="text-sm text-quiet">No features recorded yet.</p>'}
          </div>
          <div class="space-y-3">
            <h2 class="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Technical Approach</h2>
            <p class="text-sm leading-relaxed text-muted">This project went through requirements discussion, page and API structure design, implementation, testing, and release.${normalized.TechStack.length ? ` Technologies recorded for this project: ${esc(normalized.TechStack.join(', '))}.` : ''}</p>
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
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Quality and accessibility</h2>
        <p class="text-sm leading-relaxed text-muted">Standards I apply when working on this project:</p>
        <ul class="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
          ${HOME_STANDARDS.items.map((item) => `<li>${esc(item)}</li>`).join('')}
        </ul>
      </section>
      <section class="space-y-3 border-t border-line pt-8">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">What can be learned or reused</h2>
        <p class="text-sm leading-relaxed text-muted">The ${esc(normalized.Title)} project can serve as a reference if you want to build an application with similar needs. Reusable parts:</p>
        <ul class="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
          ${normalized.TechStack.length ? `<li>Technology stack: ${esc(normalized.TechStack.join(', '))}. The role of each technology is explained in the Technical Approach section.</li>` : ''}
          ${normalized.Features.length ? '<li>The key feature list on this page can serve as an initial scope reference, then be adapted to your needs.</li>' : ''}
          <li>The same workflow can be applied to other projects: discuss requirements, design the structure, implement, test, then release.</li>
        </ul>
      </section>
      ${projectCtaSectionHtml()}
      ${
        others.length
          ? `<section class="space-y-3 border-t border-line pt-8">
              <h2 class="font-display text-xl font-bold tracking-tight2 text-ink">Other projects</h2>
              <ul class="space-y-2 text-sm">${others.map((item) => `<li><a class="${linkClass}" href="/project/${toSlug(item.Title)}">${esc(item.Title)}</a></li>`).join('')}</ul>
            </section>`
          : ''
      }
      <section class="space-y-3 border-t border-line pt-8">
        ${relatedLinksList(PROJECT_RELATED_LINKS, 'Related links')}
      </section>
      <p class="text-sm text-muted">Created by <a class="${linkClass}" href="/about">${esc(siteName)}</a>, Front-End Web Developer. View the <a class="${linkClass}" href="/cv">CV</a> for the full experience.</p>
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
      <h1 class="font-display text-4xl font-black uppercase leading-heading tracking-tighter text-ink sm:text-5xl">Privacy Policy</h1>
      <p class="text-sm text-quiet">Last updated: December 2026</p>
    </div>
  </section>
  <section class="bg-surface px-[3%] py-16 text-ink lg:px-[14%]">
    <div class="max-w-3xl space-y-8 text-base leading-relaxed text-muted">
      <p>The ${esc(siteName)} site at maceng.my.id is a personal portfolio. This policy explains what data is collected when you use the site and how that data is used.</p>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Processing basis and consent</h2>
        <p>This site has no public account registration and does not process payment transactions. Data you submit through the contact form or comment field is processed with your consent when you submit it, to answer messages, display comments that pass moderation, and keep the site secure.</p>
        <p>Technical data such as IP addresses and request information is processed to limit repeated requests, verify security, and prevent form and API abuse. If you do not want your data processed, do not submit the contact form or comments. You can still read every public page of the site without submitting personal data.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Data collected</h2>
        <ul class="list-disc space-y-2 pl-5">
          <li>Data you submit through the contact form: name, email address, and message content.</li>
          <li>Data you submit through the comment feature: name, comment content, and profile photo when available.</li>
          <li>Technical data such as IP addresses and request information used for rate limiting, security verification, and abuse prevention.</li>
          <li>Admin session tokens stored in browser localStorage only after login and used to access the dashboard.</li>
          <li>Public data caches such as site settings, project lists, and certificates stored in browser localStorage to speed up display.</li>
          <li>This site does not set advertising cookies. Aggregate traffic statistics are collected by Cloudflare Web Analytics without cookies.</li>
        </ul>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Cookies, localStorage, and how to manage them</h2>
        <p>This site does not set advertising cookies or cross-site tracking cookies. Cloudflare Web Analytics collects aggregate traffic statistics without cookies. Browser local storage (localStorage) is used to store the following data:</p>
        <ul class="list-disc space-y-2 pl-5">
          <li><code>maceng_token</code>: admin session token after login, used to access the dashboard. This data is removed when you log out or when the server rejects the token with status 401.</li>
          <li><code>site_settings</code>: a copy of public site settings such as site name, contact, and section text so pages render faster. This data is refreshed when the site loads the latest settings.</li>
          <li><code>projects</code> and <code>certificates</code>: copies of public project and certificate lists for display caching. This data is refreshed when the server list is fetched successfully.</li>
        </ul>
        <p>You can clear local storage at any time through your browser settings, for example the site data menu or clear browsing data. Clearing this data does not delete an account because the site has no public accounts. If you are an admin, you only need to sign in again. Blocking cookies or local storage does not stop public pages from loading, but pages will fetch data from the server each time they open. Cloudflare may also set technical cookies for security challenges or edge bot management under Cloudflare's policy.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Data security</h2>
        <p>The site uses HTTPS, browser security headers, Turnstile verification, and rate limiting to protect the contact form, comments, and API. Data is accessed only by the site owner for moderation and operational purposes.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">How data is used</h2>
        <ul class="list-disc space-y-2 pl-5">
          <li>To answer messages you send through the contact form.</li>
          <li>To display comments that have been moderated and approved.</li>
          <li>To limit spam, repeated requests, and API abuse.</li>
          <li>To keep the site and admin dashboard secure.</li>
        </ul>
        <p>Data is not sold or used for advertising.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Third-party services</h2>
        <ul class="list-disc space-y-2 pl-5">
          <li>Cloudflare for hosting, the D1 database, R2 image storage, and Turnstile verification. Requests and Turnstile challenges are processed by Cloudflare.</li>
          <li>Cloudflare Web Analytics for aggregate traffic statistics without cookies.</li>
          <li>FormSubmit to send contact form content to the destination email.</li>
          <li>A Discord webhook as a notification fallback if the form email fails to deliver.</li>
        </ul>
        <p>Third-party services process data under their own privacy policies. I do not control data storage within those services.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Data retention</h2>
        <ul class="list-disc space-y-2 pl-5">
          <li>Approved comments are stored in the site database while displayed and can be removed during moderation or at your request.</li>
          <li>Comments that are rejected or marked as spam are not shown publicly and can be removed from the database.</li>
          <li>Contact messages are sent to the destination email inbox and kept as long as needed to answer the inquiry or keep a communication record.</li>
          <li>Rate limit records contain request counters and reset times in the database. This data is used to limit repeated requests and is not used to profile users.</li>
          <li>Technical data in Cloudflare service logs is processed by Cloudflare under its privacy policy and retention terms.</li>
          <li>localStorage caches in your browser remain until you clear them or the browser removes them.</li>
        </ul>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Access, correction, or deletion requests</h2>
        <p>To request access, correction, or deletion of data you submitted, email <a class="${linkClass}" href="mailto:${esc(email)}">${esc(email)}</a> with the subject Personal Data Request. Include the name or email address you used when sending a message or comment, plus the message content or comment link so the data can be found easily. I will review the request and respond through the same email address.</p>
        <p>For comments already shown on public pages, you can request deletion through that email. Data stored in your browser can be cleared yourself through browser settings without contacting me.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Privacy contact</h2>
        <p>Questions about the privacy policy, how data is processed, or data-related requests can be sent to <a class="${linkClass}" href="mailto:${esc(email)}">${esc(email)}</a>. This site is managed by ${esc(siteName)} as a personal portfolio.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Policy changes</h2>
        <p>This policy may be updated as site features change. The update date is listed at the top of the page. The latest version is always available on this page.</p>
      </div>
      <div class="space-y-3 border-t border-line pt-6">
        ${relatedLinksList(PRIVACY_RELATED_LINKS)}
      </div>
      <div class="flex flex-wrap gap-3">
        <a class="${secondaryAction}" href="/">Back to Home</a>
        <a class="${secondaryAction}" href="/terms-of-service">Terms of Service</a>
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
      <h1 class="font-display text-4xl font-black uppercase leading-heading tracking-tighter text-ink sm:text-5xl">Terms of Service</h1>
      <p class="text-sm text-quiet">Last updated: December 2026</p>
    </div>
  </section>
  <section class="bg-surface px-[3%] py-16 text-ink lg:px-[14%]">
    <div class="max-w-3xl space-y-8 text-base leading-relaxed text-muted">
      <p>By accessing the ${esc(siteName)} site at maceng.my.id, you agree to the following terms of service. This site is a personal portfolio and does not provide payment transactions.</p>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Content and intellectual property</h2>
        <p>Unless stated otherwise, the text, images, interface code, and design of this site belong to ${esc(siteName)}. You may read and share page links for reference. You may not copy the entire site or claim someone else's work as your own.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Site access and availability</h2>
        <p>This site is provided for portfolio purposes and may change at any time. I may add, change, or remove pages, projects, and features without prior notice. I do not guarantee that the site is always available without interruption, because maintenance, updates, or third-party service issues may make it temporarily unavailable.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Permitted use</h2>
        <ul class="list-disc space-y-2 pl-5">
          <li>Viewing the portfolio, CV, and contact information for recruitment, collaboration, or project discussions.</li>
          <li>Sending relevant messages or comments that do not violate the law.</li>
          <li>Not engaging in spam, automated attacks, unauthorized load testing, or attempts to access admin areas without authorization.</li>
        </ul>
        <p>You are responsible for the content of messages or comments you send through this site. Do not include other people's personal data without permission, and do not send misleading, threatening, or copyright-infringing content.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Data and privacy</h2>
        <p>Personal data handling is explained separately on the <a class="${linkClass}" href="/privacy-policy">Privacy Policy</a> page. By sending a message through the contact form or comment field, you understand that the submitted data is processed under that policy. Do not send confidential or sensitive information through the form because messages are forwarded to the destination email and may be stored in the inbox.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Visitor comments</h2>
        <p>Comments go through moderation before being displayed. I may edit or remove comments containing spam, harmful links, hate speech, or other people's personal data. Submitted comments are not published automatically.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">External links</h2>
        <p>This site may include links to third-party services such as GitHub, Discord, or archive storage. I do not control the content or privacy policies of those services. Visit external links at your own discretion.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Disclaimer and limitation of liability</h2>
        <p>Information on this site is provided as is for portfolio purposes. I try to keep information accurate, but I do not guarantee that the site is free from errors or interruptions. To the extent permitted by applicable law, I am not liable for indirect losses arising from use of the site or external links.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Governing law</h2>
        <p>These terms of service are interpreted under the laws of Indonesia. If there is a difference of interpretation or a site-related issue, you can contact me first by email so the matter can be resolved through discussion.</p>
      </div>
      <div class="space-y-3">
        <h2 class="font-display text-2xl font-bold tracking-tight2 text-ink">Changes and contact</h2>
        <p>These terms may be updated at any time. The latest version is always available on this page. By continuing to use the site after an update, you are considered to accept the newest version of these terms. For questions about the terms of service, contact <a class="${linkClass}" href="mailto:${esc(email)}">${esc(email)}</a>.</p>
      </div>
      <div class="space-y-3 border-t border-line pt-6">
        ${relatedLinksList(TERMS_RELATED_LINKS)}
      </div>
      <div class="flex flex-wrap gap-3">
        <a class="${secondaryAction}" href="/">Back to Home</a>
        <a class="${secondaryAction}" href="/privacy-policy">Privacy Policy</a>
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
      <h1 class="font-display text-3xl font-bold tracking-tight2 text-ink sm:text-4xl">${projectMissing ? 'Project not found' : 'Page not found'}</h1>
      <p class="text-base leading-relaxed text-muted">${projectMissing ? 'The project link does not match any published project. Check the address again or view the project list on the home page.' : 'The page you are looking for may have been moved, removed, or never existed.'}</p>
      <div class="flex flex-wrap gap-3">
        <a class="${primaryAction}" href="/">Back to Home</a>
        <a class="${secondaryAction}" href="/#Portofolio">View Portfolio</a>
        <a class="${secondaryAction}" href="/cv">View CV</a>
      </div>
    </div>
  </section>`
  return layout(settings, body)
}
