// Sumber tunggal untuk nama grup dan nilai bawaan konten halaman.
// Dipakai Worker, server Node, dan komponen React, jadi ubah di sini saja.
import techStackData from './techStack.js'

export const SITE_GROUPS = ['hero', 'about', 'cv', 'connect', 'showcase', 'brand', 'techstack']

export const DEFAULT_SETTINGS = {
  hero: {
    eyebrow: 'Portofolio / 2026',
    titleTop: 'Frontend',
    titleBottom: 'Developer',
    tagline:
      'Membangun antarmuka web yang jelas dan aksesibel dengan React dan Cloudflare.',
    roles: ['Mahasiswa Jaringan & Telekomunikasi', 'Penggemar Teknologi'],
    techStack: ['React', 'Javascript', 'Node.js', 'Tailwind'],
  },
  about: {
    heading: 'Saya membangun antarmuka web yang cepat, jelas, dan enak dipakai.',
    summary:
      'Saya adalah mahasiswa Teknik Informatika yang berfokus pada pengembangan Front-End. Saya berfokus pada penciptaan pengalaman digital yang menarik dan selalu berupaya memberikan solusi terbaik dalam setiap proyek yang saya kerjakan.',
    quote: 'Memanfaatkan AI sebagai alat profesional, bukan pengganti.',
    photoUrl: '/Photo-opt.webp',
    photoThumbUrl: '/Photo-opt-320w.webp',
  },
  cv: {
    summary:
      'Mahasiswa Teknik Informatika yang fokus pada pengembangan Front-End Web dan aplikasi web berbasis edge. Membangun antarmuka React yang responsif dan aksesibel, dipadukan dengan Cloudflare Workers, D1, dan R2, dengan prioritas pada performa, arsitektur bersih, dan pengiriman yang andal.',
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
        group: 'Tooling & Kualitas',
        items: ['Git', 'GitHub Actions', 'ESLint', 'Miniflare', 'REST APIs'],
      },
    ],
    experience: {
      role: 'Pengembang Web Front-End & Edge',
      period: '2021 sampai sekarang',
      org: 'Proyek independen',
      bullets: [
        'Membangun SPA interaktif dengan React, Vite, dan Tailwind CSS.',
        'Mengembangkan REST API dan dashboard CMS di Cloudflare Workers, D1, dan R2.',
        'Menerapkan injeksi metadata SEO, pengujian otomatis, dan pipeline CI.',
      ],
    },
    education: {
      school: 'Teknik Informatika',
      status: 'Mahasiswa',
      note: 'Fokus pada Rekayasa Web, Jaringan Komputer, dan Sistem Perangkat Lunak.',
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
        url: 'https://github.com/29nls',
      },
    ],
  },
  showcase: {
    heading: 'Portofolio',
    subheading: 'Proyek, sertifikat, dan teknologi yang saya pakai.',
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
