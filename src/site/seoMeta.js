// Metadata, structured data, and FAQ copy shared by the Worker, Node server,
// and client-side Helmet tags. Keep copy free of em dashes and invented claims.
import { toSlug } from '../utils/slug.js'

export const SITE_URL = 'https://maceng.my.id'
export const DEFAULT_EMAIL = 'niellsamosir@gmail.com'
export const DEFAULT_IMAGE = `${SITE_URL}/Meta.jpg`

export const HOME_TITLE = 'Front-End Web Developer React dan Cloudflare | Maceng'
export const HOME_DESCRIPTION =
  'Maceng, Front-End Web Developer Indonesia. Membangun antarmuka React dan Cloudflare yang cepat, aksesibel, dan rapi. Lihat portofolio dan CV saya sekarang.'
export const HOME_KEYWORDS =
  'Maceng, Front-End Web Developer, React, Vite, Tailwind CSS, Cloudflare Workers, portofolio'

export const TECH_NOTES = {
  React: 'antarmuka berbasis komponen',
  Vite: 'build dan server pengembangan yang cepat',
  'Tailwind CSS': 'sistem utilitas CSS',
  Hono: 'framework routing API yang ringan',
  'Cloudflare Workers': 'runtime edge tanpa mengelola server',
  D1: 'basis data SQLite yang terdistribusi',
  R2: 'penyimpanan objek untuk gambar',
  JavaScript: 'bahasa utama sisi klien',
  TypeScript: 'JavaScript dengan tipe statis',
  'Node.js': 'runtime JavaScript di server',
}

export const TECH_SUMMARY = `Teknologi yang saya pakai beserta perannya: ${Object.entries(TECH_NOTES)
  .map(([tech, note]) => `${tech} untuk ${note}`)
  .join(', ')}.`

export const FAQ_ITEMS = [
  {
    question: 'Siapa Maceng?',
    answer:
      'Maceng adalah mahasiswa Teknik Informatika dan Front-End Web Developer yang membangun antarmuka web dengan React, Vite, dan Tailwind CSS.',
  },
  {
    question: 'Apa fokus pengembangan web yang Anda kerjakan?',
    answer:
      'Saya mengerjakan antarmuka React yang responsif dan aksesibel, dashboard admin, serta REST API di Cloudflare Workers dengan D1 dan R2.',
  },
  {
    question: 'Teknologi apa yang digunakan di portofolio ini?',
    answer:
      'Situs ini memakai React, Vite, Tailwind CSS, Hono, Cloudflare Workers, D1, dan R2. Proyek lain juga memakai JavaScript, TypeScript, Python, Node.js, Git, dan GitHub Actions.',
  },
  {
    question: 'Bagaimana cara melihat CV dan portofolio?',
    answer:
      'Buka halaman CV di /cv untuk ringkasan pengalaman dan keahlian, lalu lihat detail proyek di halaman Portofolio. Semua tautan tersedia di navigasi atas.',
  },
  {
    question: 'Bagaimana cara menghubungi Maceng?',
    answer:
      'Kirim pesan melalui formulir kontak di halaman utama atau email ke alamat yang tertera di bagian Kontak dan footer situs.',
  },
  {
    question: 'Apakah kode sumber proyek tersedia?',
    answer:
      'Profil GitHub 29nls berisi repositori publik yang dapat dilihat. Beberapa proyek mungkin memiliki kode sumber privat.',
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
        inLanguage: 'id-ID',
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: siteName,
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/Photo-opt-320w.webp`,
        email,
        description: 'Portofolio pribadi Maceng, Front-End Web Developer.',
        address: {
          '@type': 'PostalAddress',
          addressCountry: 'ID',
        },
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'Pertanyaan umum',
          email,
          availableLanguage: ['Indonesian'],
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
    inLanguage: 'id-ID',
    isPartOf: { '@id': `${SITE_URL}/#website`, name: siteName, url: `${SITE_URL}/` },
  }
}

export const cvJsonLd = (settings = {}) => {
  const siteName = settings.brand?.siteName || 'Maceng'
  const email = settings.connect?.contactEmail || DEFAULT_EMAIL
  return {
    ...webPageJsonLd('ProfilePage', {
      name: `CV ${siteName}, Front-End Web Developer`,
      description: `Curriculum Vitae ${siteName}, Front-End Web Developer dan mahasiswa Teknik Informatika.`,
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
      project.Description || `Proyek ${project.Title} oleh ${siteName}, Front-End Web Developer.`,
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
      description: `Curriculum Vitae ${siteName}, Front-End Web Developer dan mahasiswa Teknik Informatika. Lihat pengalaman, keahlian React, dan proyek pilihan.`,
      canonical: `${SITE_URL}/cv`,
      image: DEFAULT_IMAGE,
      robots: 'index, follow',
      jsonLd: cvJsonLd(settings),
    },
    about: {
      title: `Tentang ${siteName} | Front-End Web Developer`,
      description: `Kenali ${siteName}, mahasiswa Teknik Informatika dan Front-End Web Developer yang membangun antarmuka React dan aplikasi edge Cloudflare.`,
      canonical: `${SITE_URL}/about`,
      image: DEFAULT_IMAGE,
      robots: 'index, follow',
      jsonLd: webPageJsonLd('AboutPage', {
        name: `Tentang ${siteName}`,
        description: `Tentang ${siteName}, Front-End Web Developer dan mahasiswa Teknik Informatika.`,
        url: `${SITE_URL}/about`,
        settings,
      }),
    },
    privacy: {
      title: `Kebijakan Privasi | ${siteName}`,
      description: `Kebijakan privasi ${siteName}: data yang dikumpulkan lewat formulir kontak, komentar, Turnstile, dan cara data digunakan.`,
      canonical: `${SITE_URL}/privacy-policy`,
      image: DEFAULT_IMAGE,
      robots: 'index, follow',
      jsonLd: webPageJsonLd('WebPage', {
        name: `Kebijakan Privasi ${siteName}`,
        description: `Kebijakan privasi situs ${siteName}.`,
        url: `${SITE_URL}/privacy-policy`,
        settings,
      }),
    },
    terms: {
      title: `Syarat dan Ketentuan | ${siteName}`,
      description: `Syarat dan ketentuan penggunaan situs portofolio ${siteName}, termasuk konten, komentar, tautan eksternal, dan batasan tanggung jawab.`,
      canonical: `${SITE_URL}/terms-of-service`,
      image: DEFAULT_IMAGE,
      robots: 'index, follow',
      jsonLd: webPageJsonLd('WebPage', {
        name: `Syarat dan Ketentuan ${siteName}`,
        description: `Syarat dan ketentuan situs ${siteName}.`,
        url: `${SITE_URL}/terms-of-service`,
        settings,
      }),
    },
    notFound: {
      title: `Halaman Tidak Ditemukan | ${siteName}`,
      description: `Halaman yang Anda cari tidak tersedia di ${siteName}. Kembali ke beranda atau lihat portofolio.`,
      canonical: null,
      image: DEFAULT_IMAGE,
      robots: 'noindex, follow',
      jsonLd: null,
    },
  }

  return pages[page] || pages.notFound
}
