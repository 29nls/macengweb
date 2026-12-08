-- Contoh seed case study terstruktur (disimpan sebagai draft agar admin dapat melengkapi detail proyek nyata sebelum dipublikasikan).
-- Jalankan opsional: npx wrangler d1 execute maceng-db --local --file=worker/seed.example.sql

INSERT INTO projects (
  Title, Description, Img, Link, Github, TechStack, Features, Problem, Role, Impact, is_published, order_index
) VALUES
(
  'Portfolio CMS & Edge Showcase',
  'Full-stack personal portfolio backed by Cloudflare Workers, D1, and R2 with admin moderation dashboard.',
  '/Meta.jpg',
  'https://maceng.my.id',
  'https://github.com/maceng',
  '["React","Tailwind CSS","Hono","Cloudflare Workers","D1","R2"]',
  '["Draft & publish workflow","Comment moderation with Turnstile","Dynamic sitemap & SSR Open Graph tags"]',
  'Static portfolio lacked dynamic project publishing, secure comment moderation, and crawler-friendly social metadata.',
  'Designed and built the React SPA, Hono edge API, D1 schema migrations, and R2 image pipeline end-to-end.',
  'Eliminated unmoderated spam, cut initial bundle size by removing MUI, and enabled instant SEO indexing per project.',
  0,
  1
),
(
  'Network Telemetry Dashboard',
  'Real-time latency and packet-loss monitoring interface for multi-node lab topologies.',
  '/Meta.jpg',
  '',
  'Private',
  '["React","Vite","Tailwind CSS","Node.js"]',
  '["Live threshold alerts","Topology status cards","CSV incident export"]',
  'Lab operators relied on scattered CLI pings and had no unified view of node health or historical downtime.',
  'Built the front-end visualization components, polling state hooks, and alert severity badges.',
  'Reduced fault triage time during lab drills and made node degradation visible at a glance.',
  0,
  2
),
(
  'Interactive Study Planner',
  'Lightweight task and spaced-repetition tracker tailored for Informatics Engineering coursework.',
  '/Meta.jpg',
  '',
  'Private',
  '["React","JavaScript","Tailwind CSS","SQLite"]',
  '["Coursework deadline tracking","Keyboard-first quick add","Offline local persistence"]',
  'Generic calendar tools buried assignment priorities and lacked quick course-level progress tracking.',
  'Implemented responsive board layouts, localStorage sync, and accessible keyboard navigation.',
  'Streamlined weekly sprint planning across semester projects with zero external SaaS dependencies.',
  0,
  3
);

-- Contoh satu baris site_settings (opsional, tidak perlu dijalankan).
-- Nilai berupa JSON satu objek per grup; grup yang tidak ada memakai bawaan dari src/site/settings.js.
-- INSERT INTO site_settings (key, value) VALUES ('showcase', '{"heading":"Portfolio Showcase","subheading":"Projects, certificates, and the stack I use to build them."}');
