// Metadata, structured data, and FAQ copy shared by the Worker, Node server,
// and client-side Helmet tags. Keep copy free of em dashes and invented claims.
import { toSlug } from '../utils/slug.js'

export const SITE_URL = 'https://maceng.my.id'
export const DEFAULT_EMAIL = 'niellsamosir@gmail.com'
export const DEFAULT_IMAGE = `${SITE_URL}/Meta.jpg`

export const HOME_TITLE = 'Front-End Web Developer React and Cloudflare | Maceng'
export const HOME_DESCRIPTION =
  'Maceng, an Indonesia-based Front-End Web Developer building fast, accessible, and polished React and Cloudflare interfaces. View my portfolio and CV now.'
export const HOME_KEYWORDS =
  'Maceng, Front-End Web Developer, React, Vite, Tailwind CSS, Cloudflare Workers, portfolio'

export const TECH_NOTES = {
  React: 'component-based interfaces',
  Vite: 'fast builds and development server',
  'Tailwind CSS': 'utility-first CSS system',
  Hono: 'lightweight API routing framework',
  'Cloudflare Workers': 'serverless edge runtime',
  D1: 'distributed SQLite database',
  R2: 'object storage for images',
  JavaScript: 'primary client-side language',
  TypeScript: 'JavaScript with static types',
  'Node.js': 'JavaScript runtime on the server',
}

export const TECH_SUMMARY = `Technologies I use and their roles: ${Object.entries(TECH_NOTES)
  .map(([tech, note]) => `${tech} for ${note}`)
  .join(', ')}.`

export const FAQ_ITEMS = [
  {
    question: 'Who is Maceng?',
    answer:
      'Maceng is an Informatics Engineering student and Front-End Web Developer who builds web interfaces with React, Vite, and Tailwind CSS.',
  },
  {
    question: 'What kind of web development work do you do?',
    answer:
      'I build responsive, accessible React interfaces, admin dashboards, and REST APIs on Cloudflare Workers with D1 and R2.',
  },
  {
    question: 'What technologies does this portfolio use?',
    answer:
      'This site uses React, Vite, Tailwind CSS, Hono, Cloudflare Workers, D1, and R2. Other projects also use JavaScript, TypeScript, Python, Node.js, Git, and GitHub Actions.',
  },
  {
    question: 'How can I view the CV and portfolio?',
    answer:
      'Open the CV page at /cv for a summary of experience and skills, then view project details in the Portfolio section. All links are available in the top navigation.',
  },
  {
    question: 'How can I contact Maceng?',
    answer:
      'Send a message through the contact form on the home page or email the address listed in the Contact section and site footer.',
  },
  {
    question: 'Is the project source code available?',
    answer:
      'The GitHub profile 29nls contains public repositories you can view. Some projects may have private source code.',
  },
]

const SOCIAL_HOSTS = {
  GitHub: /(^|\.)github\.com$/i,
  Discord: /(^|\.)discord\.(com|gg)$/i,
  Instagram: /(^|\.)instagram\.com$/i,
  YouTube: /(^|\.)youtube\.com$|(^|\.)youtu\.be$/i,
  LinkedIn: /(^|\.)linkedin\.com$/i,
  TikTok: /(^|\.)tiktok\.com$/i,
}

// Hanya tautan yang host-nya cocok dengan nama platform yang ditampilkan.
// Data lama sempat menyalin URL Discord untuk Instagram/YouTube.
export const validSocialLinks = (links) => {
  const seen = new Set()
  return (Array.isArray(links) ? links : []).filter((link) => {
    if (!link || typeof link.url !== 'string') return false
    let host = ''
    try {
      host = new URL(link.url).hostname
    } catch {
      return false
    }
    const expected = SOCIAL_HOSTS[link.name]
    if (expected && !expected.test(host)) return false
    if (seen.has(link.url)) return false
    seen.add(link.url)
    return true
  })
}

export const clipText = (value, limit = 155) => {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim()
  if (text.length <= limit) return text
  const cut = text.slice(0, limit - 1)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > limit * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[,.;:\s]+$/, '')}...`
}

export const homeJsonLd = (settings = {}) => {
  const siteName = settings.brand?.siteName || 'Maceng'
  const email = settings.connect?.contactEmail || DEFAULT_EMAIL
  const sameAs = validSocialLinks(settings.connect?.links).map((link) => link.url)

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: siteName,
        description: HOME_DESCRIPTION,
        inLanguage: 'en-US',
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: siteName,
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/Photo-opt-320w.webp`,
        email,
        description: 'Personal portfolio of Maceng, Front-End Web Developer.',
        address: {
          '@type': 'PostalAddress',
          addressCountry: 'ID',
        },
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'General inquiries',
          email,
          availableLanguage: ['English', 'Indonesian'],
          areaServed: { '@type': 'Country', name: 'Indonesia' },
        },
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person`,
        name: siteName,
        url: `${SITE_URL}/`,
        image: `${SITE_URL}/Photo-opt.webp`,
        jobTitle: 'Front-End Web Developer',
        email,
        description: HOME_DESCRIPTION,
        knowsAbout: [
          'React',
          'Vite',
          'Tailwind CSS',
          'Hono',
          'Cloudflare Workers',
          'D1',
          'R2',
          'JavaScript',
          'TypeScript',
          'Node.js',
        ],
        worksFor: { '@id': `${SITE_URL}/#organization` },
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/#faq`,
        url: `${SITE_URL}/#FAQ`,
        mainEntity: FAQ_ITEMS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
    ],
  }
}

export const webPageJsonLd = (type, { name, description, url, settings = {} }) => {
  const siteName = settings.brand?.siteName || 'Maceng'
  return {
    '@context': 'https://schema.org',
    '@type': type,
    name,
    description,
    url,
    inLanguage: 'en-US',
    isPartOf: { '@id': `${SITE_URL}/#website`, name: siteName, url: `${SITE_URL}/` },
  }
}

export const cvJsonLd = (settings = {}) => {
  const siteName = settings.brand?.siteName || 'Maceng'
  const email = settings.connect?.contactEmail || DEFAULT_EMAIL
  return {
    ...webPageJsonLd('ProfilePage', {
      name: `CV ${siteName}, Front-End Web Developer`,
      description: `Curriculum Vitae of ${siteName}, Front-End Web Developer and Informatics Engineering student.`,
      url: `${SITE_URL}/cv`,
      settings,
    }),
    mainEntity: {
      '@type': 'Person',
      name: siteName,
      jobTitle: 'Front-End Web Developer',
      email,
      url: `${SITE_URL}/`,
    },
  }
}

export const projectJsonLd = (project, settings = {}) => {
  const siteName = settings.brand?.siteName || 'Maceng'
  const slug = toSlug(project.Title)
  const canonical = `${SITE_URL}/project/${slug}`
  let techStack = []
  try {
    techStack = Array.isArray(project.TechStack)
      ? project.TechStack
      : JSON.parse(project.TechStack || '[]')
  } catch {
    techStack = []
  }
  const image = project.Img
    ? project.Img.startsWith('http')
      ? project.Img
      : `${SITE_URL}${project.Img.startsWith('/') ? '' : '/'}${project.Img}`
    : DEFAULT_IMAGE

  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.Title,
    description: project.Description || '',
    url: canonical,
    image,
    keywords: techStack,
    author: { '@type': 'Person', name: siteName, url: `${SITE_URL}/` },
    isPartOf: { '@id': `${SITE_URL}/#website` },
  }
}

export const getPageMeta = (page, { settings = {}, project = null } = {}) => {
  const siteName = settings.brand?.siteName || 'Maceng'

  if (page === 'project' && project) {
    const slug = toSlug(project.Title)
    const canonical = `${SITE_URL}/project/${slug}`
    const description = clipText(
      project.Description || `Project ${project.Title} by ${siteName}, Front-End Web Developer.`,
      155,
    )
    const image = project.Img
      ? project.Img.startsWith('http')
        ? project.Img
        : `${SITE_URL}${project.Img.startsWith('/') ? '' : '/'}${project.Img}`
      : DEFAULT_IMAGE
    return {
      title: `${project.Title} | ${siteName}`,
      description,
      canonical,
      image,
      robots: 'index, follow',
      jsonLd: projectJsonLd(project, settings),
    }
  }

  const pages = {
    home: {
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      canonical: `${SITE_URL}/`,
      image: DEFAULT_IMAGE,
      robots: 'index, follow',
      jsonLd: homeJsonLd(settings),
    },
    cv: {
      title: `CV | ${siteName}, Front-End Web Developer`,
      description: `Curriculum Vitae of ${siteName}, Front-End Web Developer and Informatics Engineering student. Explore experience, React skills, and selected projects.`,
      canonical: `${SITE_URL}/cv`,
      image: DEFAULT_IMAGE,
      robots: 'index, follow',
      jsonLd: cvJsonLd(settings),
    },
    about: {
      title: `About ${siteName} | Front-End Web Developer`,
      description: `Get to know ${siteName}, an Informatics Engineering student and Front-End Web Developer building React interfaces and edge applications on Cloudflare.`,
      canonical: `${SITE_URL}/about`,
      image: DEFAULT_IMAGE,
      robots: 'index, follow',
      jsonLd: webPageJsonLd('AboutPage', {
        name: `About ${siteName}`,
        description: `About ${siteName}, Front-End Web Developer and Informatics Engineering student.`,
        url: `${SITE_URL}/about`,
        settings,
      }),
    },
    privacy: {
      title: `Privacy Policy | ${siteName}`,
      description: `Privacy policy for ${siteName}: data collected through the contact form, comments, and Turnstile, and how that data is used.`,
      canonical: `${SITE_URL}/privacy-policy`,
      image: DEFAULT_IMAGE,
      robots: 'index, follow',
      jsonLd: webPageJsonLd('WebPage', {
        name: `Privacy Policy for ${siteName}`,
        description: `Privacy policy for the ${siteName} website.`,
        url: `${SITE_URL}/privacy-policy`,
        settings,
      }),
    },
    terms: {
      title: `Terms of Service | ${siteName}`,
      description: `Terms of service for the ${siteName} portfolio website, covering content, comments, external links, and liability limits.`,
      canonical: `${SITE_URL}/terms-of-service`,
      image: DEFAULT_IMAGE,
      robots: 'index, follow',
      jsonLd: webPageJsonLd('WebPage', {
        name: `Terms of Service for ${siteName}`,
        description: `Terms of service for the ${siteName} website.`,
        url: `${SITE_URL}/terms-of-service`,
        settings,
      }),
    },
    notFound: {
      title: `Page Not Found | ${siteName}`,
      description: `The page you are looking for is not available on ${siteName}. Return home or view the portfolio.`,
      canonical: null,
      image: DEFAULT_IMAGE,
      robots: 'noindex, follow',
      jsonLd: null,
    },
  }

  return pages[page] || pages.notFound
}

const ADMIN_SECTIONS = {
  projects: 'Projects',
  certificates: 'Certificates',
  comments: 'Comments',
  site: 'Site',
}

export const getAdminMeta = (path = '/dashboard') => {
  if (path === '/login') {
    return {
      title: 'Sign In | Maceng',
      description: 'Admin sign-in for the Maceng portfolio dashboard.',
      canonical: null,
      image: DEFAULT_IMAGE,
      robots: 'noindex, nofollow',
      jsonLd: null,
    }
  }
  const section = path.startsWith('/dashboard/') ? path.split('/')[2] : ''
  const label = ADMIN_SECTIONS[section]
  return {
    title: label ? `${label} | Dashboard | Maceng` : 'Dashboard | Maceng',
    description: 'Content management dashboard for maceng.my.id.',
    canonical: null,
    image: DEFAULT_IMAGE,
    robots: 'noindex, nofollow',
    jsonLd: null,
  }
}
