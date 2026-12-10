# Maceng Portfolio

Personal portfolio site for Maceng, live at [maceng.my.id](https://maceng.my.id). Public portfolio plus an admin dashboard, backed by one API implemented twice: a Hono Cloudflare Worker for production and a Hono Node server with SQLite for local development.

---

## Stack

| Layer | What it uses |
|---|---|
| Frontend | React 18, Vite 5, Tailwind CSS 3, React Router 6, Framer Motion, Lucide icons |
| Production API | Hono on Cloudflare Workers, D1 (SQLite), R2 for uploads |
| Local API | Hono on Node, better-sqlite3, `server/uploads/` |
| Auth | Email + password, PBKDF2 hash, JWT in `localStorage` |
| Abuse control | Cloudflare Turnstile on public forms, per-key rate limiting in D1 |

Supabase, AOS, and Material UI appear in older revisions of this project. No source file imports them, and the application no longer uses them.

---

## Requirements

- Node.js 24 (matches CI in `.github/workflows/ci.yml`)
- npm
- Optional for deployment: a Cloudflare account with Wrangler authenticated

---

## Run locally

```bash
git clone https://github.com/29nls/macengweb.git
cd macengweb
npm install
node server/index.js     # API on :3001, creates server/data/maceng.db on first run
npm run dev              # Vite on :5173, proxies /api and /uploads to :3001
```

Open `http://localhost:5173`. There is no `npm run server` script; run the Node entry point directly. If you have a `.dev.vars`, load it with `node --env-file=.dev.vars server/index.js`.

To serve the built site and the API from a single origin instead:

```bash
npm start                # runs the build, then serves dist/ and the API from :3001
```

Local admin account, seeded by `server/index.js`: `maceng@local.dev` / `maceng123`. Change it in the `users` table.

---

## Environment variables

`server/index.js` reads configuration from the process environment; it does not load `.dev.vars` by itself. `wrangler dev` does load `.dev.vars`. For the Node server, pass the file explicitly with Node's built-in flag:

```bash
cp .dev.vars.example .dev.vars
node --env-file=.dev.vars server/index.js
```

| Variable | Required | Purpose |
|---|---|---|
| `JWT_SECRET` | yes | Signs session tokens. Use a long random string. |
| `PBKDF2_ITERATIONS` | no | Password hash rounds. Defaults to 100000. |
| `ENVIRONMENT` | no | `development` enables local behavior such as skipping Turnstile. |
| `TURNSTILE_SECRET_KEY` | production only | Verifies Turnstile tokens server side. |
| `VITE_TURNSTILE_SITE_KEY` | production only | Renders the Turnstile widget in the browser. |
| `DISCORD_WEBHOOK_URL` | no | Posts new comments to a Discord channel. |

For deployment, set secrets with Wrangler instead of committing them:

```bash
npx wrangler secret put JWT_SECRET
npx wrangler secret put TURNSTILE_SECRET_KEY
npx wrangler secret put DISCORD_WEBHOOK_URL
```

When both Turnstile keys are empty, the public forms skip the challenge. That is the local default and it is not safe for production.

---

## Database

`worker/schema.sql` holds the full schema and is the reference for both runtimes. Tables: `projects`, `certificates`, `comments`, `users`, `rate_limits`, `site_settings`.

Apply it to D1:

```bash
npm run db:local     # local D1 used by wrangler dev
npm run db:remote    # production D1
```

The Node server creates its own SQLite schema on first start, so local development needs no separate migration step. The two schemas are maintained by hand and must stay in sync.

---

## Commands

```bash
npm run dev            # Vite dev server on :5173
npm run build          # syncs the tech stack, then builds dist/
npm start              # build, then serve dist/ and the API from :3001
npm run lint           # eslint .
npm test               # Worker integration tests through Miniflare
npm run worker:dev     # build, then wrangler dev
npm run worker:deploy  # build, then wrangler deploy
npm run db:local       # apply the schema to local D1
npm run db:remote      # apply the schema to production D1
npm run sync:techstack # refresh src/site/techStack.js from GitHub
```

`npm run build` rewrites `src/site/techStack.js` with a fresh `generatedAt` timestamp. Expect that file to show as modified after every build.

---

## Routes

Public:

| Path | Page |
|---|---|
| `/` | Landing page with the `Home`, `About`, `Portofolio`, and `Contact` sections |
| `/project/:slug` | Project detail, server-rendered meta tags for crawlers |
| `/cv` | Printable CV |
| `/login` | Admin sign in |
| `*` | Not found |

Admin, behind `/dashboard`:

| Path | Panel |
|---|---|
| `/dashboard/projects` | Create, edit, delete projects; image, links, tech stack, publish state, order |
| `/dashboard/certificates` | Upload and delete certificate images |
| `/dashboard/comments` | Moderate, reply to, pin, and delete comments |
| `/dashboard/site` | Edit site content groups: hero, about, cv, connect, showcase, brand, techstack |

---

## API

Implemented in both `worker/index.js` and `server/index.js`. A change to one must land in the other with the same status codes and payloads.

| Method | Path | Auth |
|---|---|---|
| `GET` | `/api/health` | no |
| `POST` | `/api/login` | no, rate limited |
| `GET` | `/api/me` | yes |
| `GET` | `/api/projects` | no, published only |
| `GET` | `/api/projects/:id` | no, published only |
| `GET` | `/api/admin/projects` | yes, includes drafts |
| `POST` `PUT` `DELETE` | `/api/projects`, `/api/projects/:id` | yes |
| `PATCH` | `/api/projects/:id/publish` | yes |
| `GET` | `/api/certificates` | no |
| `POST` `DELETE` | `/api/certificates`, `/api/certificates/:id` | yes |
| `GET` | `/api/comments` | no, approved only |
| `GET` | `/api/admin/comments` | yes, all statuses |
| `POST` | `/api/comments` | no, rate limited |
| `PATCH` | `/api/comments/:id/moderate` | yes |
| `PATCH` | `/api/comments/:id/pin` | yes |
| `DELETE` | `/api/comments/:id` | yes |
| `GET` | `/api/counts` | no |
| `GET` | `/api/settings` | no |
| `PUT` `DELETE` | `/api/admin/settings/:group` | yes |
| `POST` | `/api/upload` | yes, max 5MB |
| `GET` | `/uploads/:name` | no |

Public project reads filter on `is_published = 1`. Uploads are converted to WebP with a 640w thumbnail.

---

## Design

`design.md` holds the visual direction: palette, type scale, shape, motion, and the ENERGY / RHYTHM / MOTION dials. Tokens live in `tailwind.config.js` and the `:root` block of `src/index.css`. Both derive from `design.md`, so change the direction there first.

---

## Deploy

Cloudflare Workers with D1 and R2. Configuration is in `wrangler.jsonc`; the custom domains are `maceng.my.id` and `www.maceng.my.id`, and `www` redirects to the apex with a 301.

```bash
npm run worker:deploy
```

CI in `.github/workflows/ci.yml` runs lint, build, and the Worker integration tests on every push, then deploys `main` to production. Pull requests upload a preview version when `CLOUDFLARE_API_TOKEN` is configured.

---

## Credits

Built by Maceng. Site: [maceng.my.id](https://maceng.my.id). Repository: [29nls/macengweb](https://github.com/29nls/macengweb).

Thanks to [LottieFiles](https://lottiefiles.com/free-animation/coding-NWhbxMOVgP) for the coding animation.
