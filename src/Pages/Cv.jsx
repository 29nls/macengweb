import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Printer,
  ExternalLink,
  Mail,
  Globe,
  Code2,
  Award,
  Briefcase,
  GraduationCap,
} from "lucide-react";
import { api } from "../api";
import { prepareProjects } from "../utils/projects";
import { toSlug } from "../utils/slug";
import SpotlightCard from "../components/ui/SpotlightCard";
import MovingBorder from "../components/ui/MovingBorder";

const SKILLS = [
  {
    group: "Front-End",
    items: ["React", "JavaScript (ES6+)", "Tailwind CSS", "HTML5", "CSS3", "Vite"],
  },
  {
    group: "Back-End & Edge",
    items: ["Node.js", "Hono", "Cloudflare Workers", "D1 / SQLite", "R2 Storage"],
  },
  {
    group: "Tooling & Quality",
    items: ["Git", "GitHub Actions", "ESLint", "Miniflare", "REST APIs"],
  },
];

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
      if (Array.isArray(cachedCerts)) {
        setCertCount(cachedCerts.length);
      }
    } catch {
      // ignore corrupted cache
    }

    Promise.all([api.get("/api/projects"), api.get("/api/certificates")])
      .then(([pData, cData]) => {
        if (cancelled) return;
        setProjects(prepareProjects(pData || []));
        setCertCount(Array.isArray(cData) ? cData.length : 0);
      })
      .catch(() => {
        // keep cached data if API fails
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const featuredProjects = projects.slice(0, 4);

  return (
    <>
      <Helmet>
        <title>CV — Maceng | Front-End Web Developer</title>
        <meta
          name="description"
          content="Curriculum Vitae Maceng — Front-End Web Developer & Informatics Engineering Student."
        />
        <link rel="canonical" href="https://maceng.my.id/cv" />
      </Helmet>

      <div className="min-h-screen bg-[#030014] text-gray-100 py-8 px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Top Action Bar (hidden when printing) */}
        <div className="max-w-4xl mx-auto mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm text-gray-200 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Portfolio</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <a
              href="https://drive.google.com/drive/folders/1BOm51Grsabb3zj6Xk27K-iRwI1zITcpo"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm text-gray-300 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Certificate Archive</span>
            </a>
            <MovingBorder
              type="button"
              onClick={() => window.print()}
              className="shadow-lg"
              innerClassName="px-4 py-2 text-sm"
            >
              <Printer className="w-4 h-4 text-indigo-300" />
              <span>Print / Save PDF</span>
            </MovingBorder>
          </div>
        </div>

        {/* Printable CV Sheet */}
        <main
          id="cv-sheet"
          className="max-w-4xl mx-auto bg-[#0b091e]/90 border border-white/12 rounded-2xl p-6 sm:p-10 space-y-8 shadow-2xl"
        >
          {/* Header */}
          <header className="border-b border-white/10 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Maceng
              </h1>
              <p className="text-indigo-300 font-medium text-base sm:text-lg mt-1">
                Front-End Web Developer · Informatics Engineering
              </p>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs sm:text-sm text-gray-300">
              <a
                href="https://maceng.my.id"
                className="inline-flex items-center gap-1.5 hover:text-indigo-300 transition-colors"
              >
                <Globe className="w-3.5 h-3.5 text-indigo-400" />
                maceng.my.id
              </a>
              <a
                href="https://discord.com/users/879164703878807612"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-indigo-300 transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-indigo-400" />
                Discord: Maceng
              </a>
            </div>
          </header>

          {/* Summary */}
          <section className="space-y-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-indigo-300">
              Profile Summary
            </h2>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
              Informatics Engineering student focused on Front-End Web Development and
              edge-backed web applications. Builds responsive, accessible React interfaces
              paired with Cloudflare Workers, D1, and R2 storage, prioritizing performance,
              clean architecture, and reliable delivery.
            </p>
          </section>

          {/* Technical Skills */}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-indigo-300 flex items-center gap-2">
              <Code2 className="w-4 h-4" />
              Technical Skills
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {SKILLS.map((group) => (
                <SpotlightCard
                  key={group.group}
                  className="p-4 rounded-xl bg-white/[0.03] space-y-2 cv-card"
                >
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                    {group.group}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="px-2 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-xs text-gray-200 cv-chip"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </SpotlightCard>
              ))}
            </div>
          </section>

          {/* Experience & Education */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-indigo-300 flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                Experience
              </h2>
              <SpotlightCard className="p-4 rounded-xl bg-white/[0.03] space-y-1.5 cv-card">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-white text-sm">
                    Front-End & Edge Web Developer
                  </h3>
                  <span className="text-xs text-gray-400">2021 – Present</span>
                </div>
                <p className="text-xs text-indigo-300">Independent Projects</p>
                <ul className="list-disc list-inside text-xs text-gray-300 space-y-1 pt-1">
                  <li>Built interactive SPAs with React, Vite, and Tailwind CSS.</li>
                  <li>Developed REST APIs and CMS dashboards on Cloudflare Workers, D1, and R2.</li>
                  <li>Implemented SEO metadata injection, automated tests, and CI/CD pipelines.</li>
                </ul>
              </SpotlightCard>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-indigo-300 flex items-center gap-2">
                <GraduationCap className="w-4 h-4" />
                Education & Certifications
              </h2>
              <SpotlightCard className="p-4 rounded-xl bg-white/[0.03] space-y-2 cv-card">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-white text-sm">
                      Informatics Engineering
                    </h3>
                    <span className="text-xs text-gray-400">Undergraduate</span>
                  </div>
                  <p className="text-xs text-gray-300 mt-1">
                    Focus on Web Engineering, Computer Networks, and Software Systems.
                  </p>
                </div>
                <div className="pt-2 border-t border-white/10 flex items-center gap-2 text-xs text-gray-300">
                  <Award className="w-4 h-4 text-purple-400 shrink-0" />
                  <span>
                    {certCount} verified course & technical certificates published on portfolio.
                  </span>
                </div>
              </SpotlightCard>
            </div>
          </section>

          {/* Featured Projects */}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-indigo-300">
              Featured Projects
            </h2>
            {featuredProjects.length === 0 ? (
              <p className="text-xs text-gray-400">
                Published projects appear here automatically.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {featuredProjects.map((project) => {
                  const slug = toSlug(project.Title);
                  return (
                    <SpotlightCard
                      key={project.id}
                      className="p-4 rounded-xl bg-white/[0.03] space-y-2 cv-card"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-white text-sm">
                          {project.Title}
                        </h3>
                        {slug && (
                          <Link
                            to={`/project/${slug}`}
                            className="text-xs text-indigo-300 hover:underline shrink-0 print:hidden"
                          >
                            Details
                          </Link>
                        )}
                      </div>
                      {project.Description && (
                        <p className="text-xs text-gray-300 leading-relaxed line-clamp-3">
                          {project.Description}
                        </p>
                      )}
                      {project.Impact && (
                        <p className="text-xs text-emerald-300/90 leading-relaxed">
                          Impact: {project.Impact}
                        </p>
                      )}
                      {project.TechStack?.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {project.TechStack.slice(0, 5).map((tech) => (
                            <span
                              key={tech}
                              className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[11px] text-gray-300 cv-chip"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </SpotlightCard>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      </div>
    </>
  );
}
