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
      'Menciptakan Website Yang Inovatif, Fungsional, dan User-Friendly untuk Solusi Digital.',
    roles: ['Network & Telecom Student', 'Tech Enthusiast'],
    techStack: ['React', 'Javascript', 'Node.js', 'Tailwind'],
  },
  about: {
    heading: 'Saya membangun antarmuka web yang cepat, jelas, dan enak dipakai.',
    summary:
      'Saya adalah mahasiswa Teknik Informatika yang berfokus pada pengembangan Front-End. Saya berfokus pada penciptaan pengalaman digital yang menarik dan selalu berupaya memberikan solusi terbaik dalam setiap proyek yang saya kerjakan.',
    quote: 'Leveraging AI as a professional tool, not a replacement.',
    photoUrl: '/Photo-opt.jpg',
    photoThumbUrl: '/Photo-opt-320w.webp',
  },
  cv: {
    summary:
      'Informatics Engineering student focused on Front-End Web Development and edge-backed web applications. Builds responsive, accessible React interfaces paired with Cloudflare Workers, D1, and R2 storage, prioritizing performance, clean architecture, and reliable delivery.',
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
        'Implemented SEO metadata injection, automated tests, and CI pipelines.',
      ],
    },
    education: {
      school: 'Informatics Engineering',
      status: 'Undergraduate',
      note: 'Focus on Web Engineering, Computer Networks, and Software Systems.',
    },
    archiveUrl: 'https://drive.google.com/drive/folders/1BOm51Grsabb3zj6Xk27K-iRwI1zITcpo',
  },
  connect: {
    contactEmail: 'ekizulfarrachman@gmail.com',
    links: [
      {
        name: 'Discord',
        label: 'Discord',
        handle: "Let's connect",
        url: 'https://discord.com/users/879164703878807612',
      },
      {
        name: 'Instagram',
        label: 'Instagram',
        handle: '@maceng',
        url: 'https://discord.com/users/879164703878807612',
      },
      {
        name: 'YouTube',
        label: 'YouTube',
        handle: '@maceng',
        url: 'https://discord.com/users/879164703878807612',
      },
      {
        name: 'GitHub',
        label: 'GitHub',
        handle: '@Maceng',
        url: 'https://discord.com/users/879164703878807612',
      },
    ],
  },
  showcase: {
    heading: 'Portfolio Showcase',
    subheading: 'Projects, certificates, and the stack I use to build them.',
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
