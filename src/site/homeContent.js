// Copy for homepage sections shared by the React app and the server-rendered
// fallback. Keep it free of em dashes and invented claims.
export const HOME_SERVICES = {
  id: 'Layanan',
  label: 'Services',
  title: 'Services I work on',
  intro:
    'I help turn requirements into web interfaces that are clear, fast, and easy to maintain. Typical scope I handle:',
  items: [
    'Responsive landing pages and personal portfolios with React, Vite, and Tailwind CSS.',
    'Single-page web applications with routing, forms, and clear state management.',
    'Admin dashboards and CMS tools for managing content, image uploads, and comment moderation.',
    'REST APIs on Cloudflare Workers with D1 databases and R2 image storage.',
    'SEO metadata, structured data, and automated testing before release.',
    'Turnstile verification, rate limiting, and secure contact form relays.',
  ],
}

export const HOME_PROCESS = {
  id: 'Proses',
  label: 'Process',
  title: 'How I work',
  steps: [
    {
      title: 'Discuss requirements',
      body: 'I understand the goals, audience, page content, and technical constraints before writing code.',
    },
    {
      title: 'Design the structure',
      body: 'Information is organized into clear sections with heading hierarchy, navigation, and paths to contact.',
    },
    {
      title: 'Implement',
      body: 'Interfaces are built with React, Vite, and Tailwind CSS, then connected to a Hono API on Cloudflare Workers.',
    },
    {
      title: 'Test and review',
      body: 'I check desktop and mobile views, keyboard accessibility, SEO metadata, and form behavior.',
    },
    {
      title: 'Release and document',
      body: 'Changes are deployed, then checked on the production domain to confirm they match the local build.',
    },
  ],
}

export const HOME_STANDARDS = {
  id: 'Standar',
  label: 'Standards',
  title: 'Standards I apply',
  items: [
    'Semantic markup with ordered headings, landmarks, and a skip link to the main content.',
    'WCAG AA color contrast, visible keyboard focus, and prefers-reduced-motion support.',
    'Images with explicit dimensions and below-the-fold lazy loading to reduce layout shift.',
    'Page metadata, canonical URLs, Open Graph, and JSON-LD that match visible content.',
    'Automated tests and reproducible builds before changes are deployed.',
    'Forms with visible labels, honeypots, Turnstile verification, and server-side rate limits.',
  ],
}

export const PROJECT_CTA = {
  label: 'Collaboration',
  title: 'Need a similar project?',
  intro:
    'Have a need with a scope like this project? I work on landing pages, web applications, admin dashboards, and edge APIs. Every project starts with a requirements discussion, followed by structure design, implementation, testing, and a release on the production domain. Send the details by email through the Contact section, or view my CV and About page for the full experience.',
}
