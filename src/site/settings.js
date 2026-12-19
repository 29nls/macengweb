// Sumber tunggal untuk nama grup dan nilai bawaan konten halaman.
// Dipakai Worker, server Node, dan komponen React, jadi ubah di sini saja.
import techStackData from './techStack.js'

export const SITE_GROUPS = ['hero', 'about', 'cv', 'connect', 'showcase', 'brand', 'techstack']

export const DEFAULT_SETTINGS = {
  hero: {
    eyebrow: 'Portfolio / 2026',
    titleTop: 'Frontend',
    titleBottom: 'Developer',
    tagline:
      'I build clear, accessible web interfaces with React and Cloudflare.',
    roles: ['Networks & Telecommunications Student', 'Technology Enthusiast'],
    techStack: ['React', 'Javascript', 'Node.js', 'Tailwind'],
  },
  about: {
    heading: 'I build web interfaces that are fast, clear, and easy to use.',
    summary:
      'I am an Informatics Engineering student focused on Front-End development. I care about creating engaging digital experiences and always aim to deliver the best solution for every project I work on.',
    quote: 'Using AI as a professional tool, not a replacement.',
    photoUrl: '/Photo-opt.webp',
    photoThumbUrl: '/Photo-opt-320w.webp',
  },
  cv: {
    summary:
      'Informatics Engineering student focused on Front-End Web development and edge-based web applications. I build responsive, accessible React interfaces paired with Cloudflare Workers, D1, and R2, with an emphasis on performance, clean architecture, and reliable delivery.',
    skills: [
      {
        group: 'Front-End',
        items: ['React', 'JavaScript (ES6+)', 'Tailwind CSS', 'HTML5', 'CSS3', 'Vite'],
      },
      {
        group: 'Back-End & Edge',
        items: ['Node.js', 'Hono', 'Cloudflare Workers', 'D1 / SQLite', 'R2 Storage'],
      },
      {
        group: 'Tooling & Quality',
        items: ['Git', 'GitHub Actions', 'ESLint', 'Miniflare', 'REST APIs'],
      },
    ],
    experience: {
      role: 'Front-End & Edge Web Developer',
      period: '2021 to present',
      org: 'Independent projects',
      bullets: [
        'Built interactive SPAs with React, Vite, and Tailwind CSS.',
        'Developed REST APIs and CMS dashboards on Cloudflare Workers, D1, and R2.',
        'Implemented SEO metadata injection, automated testing, and CI pipelines.',
      ],
    },
    education: {
      school: 'Informatics Engineering',
      status: 'Student',
      note: 'Focus on Web Engineering, Computer Networks, and Software Systems.',
    },
    archiveUrl: 'https://drive.google.com/drive/folders/1VY120YxtPM9WOocbYPP3dxISybcN8Akx?usp=sharing',
  },
  connect: {
    contactEmail: 'niellsamosir@gmail.com',
    links: [
      {
        name: 'Discord',
        label: 'Discord',
        handle: "Let's connect",
        url: 'https://discord.com/users/879164703878807612',
      },
      {
        name: 'GitHub',
        label: 'GitHub',
        handle: '@Maceng',
        url: 'https://github.com/29nls',
      },
    ],
  },
  showcase: {
    heading: 'Portfolio',
    subheading: 'Projects, certificates, and technologies I use.',
  },
  brand: {
    siteName: 'Maceng',
    faviconUrl: '/Photo-opt-320w.webp',
  },
  // Diisi skrip build dari GitHub 29nls; admin bisa menimpanya lewat dashboard.
  techstack: {
    user: techStackData.user || '29nls',
    items: Array.isArray(techStackData.items) ? techStackData.items : [],
    generatedAt: techStackData.generatedAt || '',
  },
}

const isPlainObject = (value) =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)

// Setiap grup selalu ada, jadi komponen tidak perlu menjaga grup yang hilang.
export const mergeSettings = (stored) => {
  const source = isPlainObject(stored) ? stored : {}
  const merged = {}
  for (const group of SITE_GROUPS) {
    const defaults = DEFAULT_SETTINGS[group]
    const saved = source[group]
    merged[group] = isPlainObject(saved) ? { ...defaults, ...saved } : { ...defaults }
  }
  return merged
}
