import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Printer,
  ExternalLink,
  Globe,
  Code2,
  Award,
  Briefcase,
  GraduationCap,
} from "lucide-react";
import { api } from "../api";
import { prepareProjects } from "../utils/projects";
import { toSlug } from "../utils/slug";

const SKILLS = [
  { group: "Front-End", items: ["React", "JavaScript (ES6+)", "Tailwind CSS", "HTML5", "CSS3", "Vite"] },
  { group: "Back-End & Edge", items: ["Node.js", "Hono", "Cloudflare Workers", "D1 / SQLite", "R2 Storage"] },
  { group: "Tooling & Quality", items: ["Git", "GitHub Actions", "ESLint", "Miniflare", "REST APIs"] },
];

const SectionLabel = ({ children }) => (
  <h2 className="flex items-center gap-3 text-xs uppercase tracking-[0.12em] text-quiet">
    <span className="h-px w-6 bg-line" aria-hidden="true" />
    {children}
  </h2>
);

export default function CvPage() {
  const [projects, setProjects] = useState([]);
  const [certCount, setCertCount] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
    let cancelled = false;

    try {
      const cachedProjects = JSON.parse(localStorage.getItem("projects") || "[]");
      if (Array.isArray(cachedProjects) && cachedProjects.length > 0) {
        setProjects(prepareProjects(cachedProjects));
      }
      const cachedCerts = JSON.parse(localStorage.getItem("certificates") || "[]");
      if (Array.isArray(cachedCerts)) setCertCount(cachedCerts.length);
    } catch {
      // cache korup: biarkan fetch di bawah mengisi ulang
    }

    Promise.all([api.get("/api/projects"), api.get("/api/certificates")])
      .then(([pData, cData]) => {
        if (cancelled) return;
        setProjects(prepareProjects(pData || []));
        setCertCount(Array.isArray(cData) ? cData.length : 0);
      })
      .catch(() => {
        // biarkan cache terpakai kalau API gagal
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const featuredProjects = projects.slice(0, 4);

  return (
    <>
      <Helmet>
        <title>CV | Maceng, Front-End Web Developer</title>
        <meta
          name="description"
          content="Curriculum Vitae Maceng, Front-End Web Developer dan mahasiswa Teknik Informatika."
        />
        <link rel="canonical" href="https://maceng.my.id/cv" />
      </Helmet>

      <div className="min-h-screen bg-surface px-[5%] lg:px-[10%] py-10">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <Link
              to="/"
              className="inline-flex h-10 items-center gap-2 border border-line px-4 text-xs uppercase tracking-[0.12em] text-muted transition-colors duration-200 ease-craft hover:border-ink/40 hover:text-ink"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back</span>
            </Link>

            <div className="flex items-center gap-2.5">
              <a
                href="https://drive.google.com/drive/folders/1BOm51Grsabb3zj6Xk27K-iRwI1zITcpo"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 border border-line px-4 text-xs uppercase tracking-[0.12em] text-muted transition-colors duration-200 ease-craft hover:border-ink/40 hover:text-ink"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Certificate Archive</span>
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-10 items-center gap-2 border border-accent px-4 text-xs uppercase tracking-[0.12em] text-accent transition-colors duration-200 ease-craft hover:border-accent-warm hover:text-accent-warm"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Print / Save PDF</span>
              </button>
            </div>
          </div>

          <main id="cv-sheet" className="border border-line bg-surface p-6 sm:p-10 space-y-8">
            <header className="border-b border-line pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 className="text-3xl sm:text-4xl font-semibold tracking-tightest text-ink">
                  Maceng
                </h1>
                <p className="mt-1 text-sm text-muted">
                  Front-End Web Developer, Informatics Engineering
                </p>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted">
                <a href="https://maceng.my.id" className="inline-flex items-center gap-1.5 hover:text-ink transition-colors">
                  <Globe className="w-3.5 h-3.5 text-quiet" aria-hidden="true" />
                  maceng.my.id
                </a>
                <a
                  href="https://discord.com/users/879164703878807612"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-ink transition-colors"
                >
                  Discord: Maceng
                </a>
              </div>
            </header>

            <section className="space-y-3">
              <SectionLabel>Profile</SectionLabel>
              <p className="text-sm text-muted leading-relaxed">
                Informatics Engineering student focused on Front-End Web Development and
                edge-backed web applications. Builds responsive, accessible React interfaces
                paired with Cloudflare Workers, D1, and R2 storage, prioritizing performance,
                clean architecture, and reliable delivery.
              </p>
            </section>

            <section className="space-y-4">
              <SectionLabel>Technical Skills</SectionLabel>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {SKILLS.map((group) => (
                  <div key={group.group} className="cv-card border border-line p-4 space-y-2">
                    <h3 className="text-xs uppercase tracking-[0.12em] text-ink">{group.group}</h3>
                    <ul className="space-y-1">
                      {group.items.map((item) => (
                        <li key={item} className="cv-chip text-xs text-muted">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="space-y-3">
                <SectionLabel>
                  <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                  Experience
                </SectionLabel>
                <div className="cv-card border border-line p-4 space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-medium text-ink">Front-End & Edge Web Developer</h3>
                    <span className="text-xs text-quiet tabular-nums">2021 to present</span>
                  </div>
                  <p className="text-xs text-quiet">Independent projects</p>
                  <ul className="space-y-1 text-xs text-muted leading-relaxed">
                    <li>Built interactive SPAs with React, Vite, and Tailwind CSS.</li>
                    <li>Developed REST APIs and CMS dashboards on Cloudflare Workers, D1, and R2.</li>
                    <li>Implemented SEO metadata injection, automated tests, and CI pipelines.</li>
                  </ul>
                </div>
              </div>

              <div className="space-y-3">
                <SectionLabel>
                  <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                  Education
                </SectionLabel>
                <div className="cv-card border border-line p-4 space-y-3">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-sm font-medium text-ink">Informatics Engineering</h3>
                      <span className="text-xs text-quiet">Undergraduate</span>
                    </div>
                    <p className="mt-1 text-xs text-muted leading-relaxed">
                      Focus on Web Engineering, Computer Networks, and Software Systems.
                    </p>
                  </div>
                  <div className="flex items-start gap-2 border-t border-line-soft pt-3 text-xs text-muted">
                    <Award className="w-3.5 h-3.5 shrink-0 text-quiet mt-0.5" aria-hidden="true" />
                    <span>
                      {certCount > 0
                        ? `${certCount} course certificates listed in the portfolio archive.`
                        : "No certificates listed yet."}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <SectionLabel>
                <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                Featured Projects
              </SectionLabel>
              {featuredProjects.length === 0 ? (
                <p className="text-xs text-quiet">Published projects appear here automatically.</p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {featuredProjects.map((project) => {
                    const slug = toSlug(project.Title);
                    return (
                      <article key={project.id} className="cv-card border border-line p-4 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-medium text-ink">{project.Title}</h3>
                          {slug && (
                            <Link
                              to={`/project/${slug}`}
                              className="shrink-0 text-xs text-accent hover:text-accent-warm print:hidden"
                            >
                              Details
                            </Link>
                          )}
                        </div>
                        {project.Description && (
                          <p className="text-xs text-muted leading-relaxed line-clamp-3">
                            {project.Description}
                          </p>
                        )}
                        {project.Impact && (
                          <p className="text-xs text-muted leading-relaxed">
                            Impact: {project.Impact}
                          </p>
                        )}
                        {project.TechStack?.length > 0 && (
                          <p className="cv-chip text-[11px] text-quiet">
                            {project.TechStack.slice(0, 5).join(", ")}
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </main>
        </div>
      </div>
    </>
  );
}
