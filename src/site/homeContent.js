// Copy for homepage sections shared by the React app and the server-rendered
// fallback. Keep it free of em dashes and invented claims.
export const HOME_SERVICES = {
  id: 'Layanan',
  label: 'Layanan',
  title: 'Layanan yang saya kerjakan',
  intro:
    'Saya membantu mengubah kebutuhan menjadi antarmuka web yang jelas, cepat, dan mudah dirawat. Ruang lingkup kerja yang biasa saya tangani:',
  items: [
    'Landing page dan portofolio pribadi yang responsif dengan React, Vite, dan Tailwind CSS.',
    'Aplikasi web satu halaman atau SPA dengan routing, formulir, dan pengelolaan state yang jelas.',
    'Dashboard admin dan CMS untuk mengelola konten, unggahan gambar, serta moderasi komentar.',
    'REST API di Cloudflare Workers dengan basis data D1 dan penyimpanan gambar R2.',
    'Optimasi metadata SEO, structured data, dan pengujian otomatis sebelum rilis.',
    'Integrasi verifikasi Turnstile, rate limit, dan relay formulir kontak yang aman.',
  ],
}

export const HOME_PROCESS = {
  id: 'Proses',
  label: 'Proses',
  title: 'Cara saya bekerja',
  steps: [
    {
      title: 'Diskusi kebutuhan',
      body: 'Saya memahami tujuan, audiens, isi halaman, dan batasan teknis sebelum menulis kode.',
    },
    {
      title: 'Rancang struktur',
      body: 'Informasi disusun menjadi bagian yang jelas, dengan hierarki heading, navigasi, dan jalur menuju kontak.',
    },
    {
      title: 'Implementasi',
      body: 'Antarmuka dibangun dengan React, Vite, dan Tailwind CSS, lalu dihubungkan ke API Hono di Cloudflare Workers.',
    },
    {
      title: 'Uji dan tinjau',
      body: 'Saya memeriksa tampilan desktop dan ponsel, aksesibilitas keyboard, metadata SEO, serta perilaku formulir.',
    },
    {
      title: 'Rilis dan dokumentasi',
      body: 'Perubahan dideploy, lalu dicek langsung di domain produksi agar hasilnya sesuai dengan build lokal.',
    },
  ],
}

export const HOME_STANDARDS = {
  id: 'Standar',
  label: 'Standar',
  title: 'Standar yang saya terapkan',
  items: [
    'Markup semantik dengan heading berurutan, landmark, dan tautan lewati ke konten utama.',
    'Kontras warna WCAG AA, fokus keyboard yang terlihat, dan dukungan prefers-reduced-motion.',
    'Gambar dengan dimensi eksplisit dan lazy loading di bawah fold untuk mengurangi pergeseran layout.',
    'Metadata halaman, canonical, Open Graph, dan JSON-LD yang sesuai dengan konten terlihat.',
    'Pengujian otomatis dan build yang direproduksi sebelum perubahan dideploy.',
    'Formulir dengan label terlihat, honeypot, verifikasi Turnstile, dan rate limit di sisi server.',
  ],
}

export const PROJECT_CTA = {
  label: 'Kolaborasi',
  title: 'Butuh proyek serupa?',
  intro:
    'Punya kebutuhan dengan ruang lingkup seperti proyek ini? Saya mengerjakan landing page, aplikasi web, dashboard admin, dan API edge. Setiap proyek dimulai dari diskusi kebutuhan, dilanjutkan dengan rancangan struktur, implementasi, pengujian, lalu rilis di domain produksi. Kirim detail kebutuhan melalui halaman kontak, atau lihat CV dan halaman tentang untuk pengalaman lengkap.',
}
