import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Printer, ExternalLink, Globe, Code2, Award, Briefcase, GraduationCap } from "lucide-react";
import { api } from "../api";
import { prepareProjects } from "../utils/projects";
import { toSlug } from "../utils/slug";
import useSiteSettings from "../site/settingsStore";
import SeoHead from "../components/SeoHead";
import Footer from "../components/Footer";
import SocialLinks from "../components/SocialLinks";
import { getPageMeta, TECH_SUMMARY } from "../site/seoMeta";

const relatedLinks = [
  { href: "/about", label: "About Maceng" },
  { href: "/#Portofolio", label: "Project portfolio" },
  { href: "/#Contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-of-service", label: "Terms of Service" },
  { href: "/", label: "Home" },
];

const SectionLabel = ({ children }) => (
  <h2 className="flex items-center gap-3 text-xs uppercase font-medium leading-none tracking-tighter text-quiet">
    <span className="h-px w-6 bg-line" aria-hidden="true" />
    {children}
  </h2>
);

const actionPrimary =
  "inline-flex h-11 items-center justify-center border border-accent px-5 text-sm font-medium text-accent transition-colors duration-200 ease-craft hover:bg-accentbright hover:border-accentbright hover:text-white";

const actionSecondary =
  "inline-flex h-11 items-center justify-center border border-line-control px-5 text-sm font-medium text-muted transition-colors duration-200 ease-craft hover:border-ink/70 hover:text-ink";

const relatedLinkClass =
  "inline-flex min-h-11 min-w-11 items-center justify-center text-accent underline decoration-accent/40 underline-offset-4 hover:text-accentbright";

export default function CvPage() {
  const settings = useSiteSettings();
  const cv = settings.cv;
  const meta = useMemo(() => getPageMeta("cv", { settings }), [settings]);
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
  const skills = Array.isArray(cv.skills) ? cv.skills.filter((g) => g.items?.length > 0) : [];
  const experience = cv.experience || {};
  const education = cv.education || {};
  const bullets = Array.isArray(experience.bullets) ? experience.bullets : [];
  const contactEmail = settings.connect?.contactEmail;

  return (
    <>
      <SeoHead {...meta} siteName={settings.brand.siteName} />

      <div className="min-h-screen bg-surface px-[3%] py-10 lg:px-[14%]">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <Link
              to="/"
              className="inline-flex h-11 items-center gap-2 border border-line-control px-4 text-xs uppercase font-medium leading-none tracking-tighter text-muted transition-colors duration-200 ease-craft hover:border-ink/70 hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back</span>
            </Link>

            <div className="flex items-center gap-2.5">
              {cv.archiveUrl && (
                <a
                  href={cv.archiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 border border-line-control px-4 text-xs uppercase font-medium leading-none tracking-tighter text-muted transition-colors duration-200 ease-craft hover:border-ink/70 hover:text-ink"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Certificate Archive</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-11 items-center gap-2 border border-accent px-4 text-xs uppercase font-medium leading-none tracking-tighter text-accent transition-colors duration-200 ease-craft hover:bg-accentbright hover:border-accentbright hover:text-white"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Print / Save PDF</span>
              </button>
            </div>
          </div>

          <main id="main-content" tabIndex={-1}>
            <div id="cv-sheet" className="space-y-8 border border-line bg-surface p-6 sm:p-10">
            <header className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
              <div>
                <h1 className="text-3xl font-medium tracking-tightest text-ink sm:text-4xl">
                  {settings.brand.siteName}
                </h1>
                <p className="mt-1 text-sm text-muted">Front-End Web Developer, Informatics Engineering</p>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted">
                <a href="https://maceng.my.id" className="inline-flex h-11 items-center gap-1.5 hover:text-ink transition-colors">
                  <Globe className="h-3.5 w-3.5 text-quiet" aria-hidden="true" />
                  maceng.my.id
                </a>
              </div>
            </header>

            {cv.summary && (
              <section className="space-y-3">
                <SectionLabel>Profile</SectionLabel>
                {settings.about?.heading && (
                  <p className="text-sm font-medium text-ink">{settings.about.heading}</p>
                )}
                <p className="text-sm leading-relaxed text-muted">{cv.summary}</p>
                {settings.about?.summary && (
                  <p className="text-sm leading-relaxed text-muted">{settings.about.summary}</p>
                )}
                {settings.about?.quote && (
                  <blockquote className="border-l border-accent pl-4 text-sm italic text-muted">
                    {settings.about.quote}
                  </blockquote>
                )}
                <p className="text-sm leading-relaxed text-muted">
                  Focus: React interfaces, admin dashboards, REST APIs, and metadata and accessibility optimization.
                </p>
                {settings.techstack?.items?.length > 0 && (
                  <p className="text-sm leading-relaxed text-muted">
                    Languages used in public repositories: {settings.techstack.items.map((item) => item.label).join(", ")}.
                  </p>
                )}
              </section>
            )}

            {skills.length > 0 && (
              <section className="space-y-4">
                <SectionLabel>Technical Skills</SectionLabel>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {skills.map((group) => (
                    <div key={group.group} className="cv-card space-y-2 border border-line p-4">
                      <h3 className="text-xs uppercase font-medium leading-none tracking-tighter text-ink">{group.group}</h3>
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
                <p className="text-sm leading-relaxed text-muted">{TECH_SUMMARY}</p>
              </section>
            )}

            <section className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {experience.role && (
                <div className="space-y-3">
                  <SectionLabel>
                    <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                    Experience
                  </SectionLabel>
                  <div className="cv-card space-y-2 border border-line p-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-sm font-medium text-ink">{experience.role}</h3>
                      {experience.period && (
                        <span className="text-xs tabular-nums text-quiet">{experience.period}</span>
                      )}
                    </div>
                    {experience.org && <p className="text-xs text-quiet">{experience.org}</p>}
                    {bullets.length > 0 && (
                      <ul className="space-y-1 text-xs leading-relaxed text-muted">
                        {bullets.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {education.school && (
                <div className="space-y-3">
                  <SectionLabel>
                    <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                    Education
                  </SectionLabel>
                  <div className="cv-card space-y-3 border border-line p-4">
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-sm font-medium text-ink">{education.school}</h3>
                        {education.status && (
                          <span className="text-xs text-quiet">{education.status}</span>
                        )}
                      </div>
                      {education.note && (
                        <p className="mt-1 text-xs leading-relaxed text-muted">{education.note}</p>
                      )}
                    </div>
                    <div className="flex items-start gap-2 border-t border-line-soft pt-3 text-xs text-muted">
                      <Award className="mt-0.5 h-3.5 w-3.5 shrink-0 text-quiet" aria-hidden="true" />
                      <span>
                        {certCount > 0
                          ? `${certCount} course certificates registered in the portfolio archive.`
                          : "No certificates registered yet."}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </section>

            <section className="space-y-4">
              <SectionLabel>
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                Selected Projects
              </SectionLabel>
              {featuredProjects.length === 0 ? (
                <p className="text-xs text-quiet">Published projects will appear here.</p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {featuredProjects.map((project) => {
                    const slug = toSlug(project.Title);
                    return (
                      <article key={project.id} className="cv-card flex h-full flex-col gap-2 border border-line p-4">
                        <h3 className="text-sm font-medium text-ink">{project.Title}</h3>
                        {project.Description && (
                          <p className="text-sm leading-relaxed text-muted">
                            {project.Description}
                          </p>
                        )}
                        {project.Impact && (
                          <p className="text-sm leading-relaxed text-muted">
                            <span className="font-medium text-ink">Impact:</span> {project.Impact}
                          </p>
                        )}
                        {project.TechStack?.length > 0 && (
                          <p className="cv-chip text-[11px] text-quiet">
                            {project.TechStack.slice(0, 5).join(", ")}
                          </p>
                        )}
                        {slug && (
                          <div className="mt-auto flex justify-end pt-1 print:hidden">
                            <Link
                              to={`/project/${slug}`}
                              className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center text-xs text-accent hover:text-accentbright"
                            >
                              View Details
                            </Link>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="space-y-3 border-t border-line pt-6">
              <SectionLabel>How to Read the Certificate Archive</SectionLabel>
              {cv.archiveUrl ? (
                <>
                  <p className="text-sm leading-relaxed text-muted">
                    The Certificate Archive link or button at the top of this page opens a Google Drive folder of course certificates in a new tab. Use that link to view the original files or download them. The number of certificates recorded in the portfolio is shown in the Education section above.
                  </p>
                  <p className="text-sm leading-relaxed text-muted">
                    Besides the Drive archive, certificates uploaded through the dashboard appear in the Certificates tab of the portfolio section on the home page. If an archive link cannot be opened, report it by email so it can be checked.
                  </p>
                </>
              ) : (
                <p className="text-sm leading-relaxed text-muted">
                  No external certificate archive is linked on this page. Certificates uploaded through the dashboard appear in the Certificates tab of the portfolio section on the home page, and the count is shown in the Education section above.
                </p>
              )}
            </section>

            <section className="space-y-3 border-t border-line pt-6">
              <SectionLabel>Contact</SectionLabel>
              {contactEmail && (
                <p className="text-sm leading-relaxed text-muted">
                  Email:{" "}
                  <a
                    href={`mailto:${contactEmail}`}
                    className="text-accent underline decoration-accent/40 underline-offset-4 hover:text-accentbright"
                  >
                    {contactEmail}
                  </a>
                  . Portfolio:{" "}
                  <a
                    href="https://maceng.my.id"
                    className="text-accent underline decoration-accent/40 underline-offset-4 hover:text-accentbright"
                  >
                    maceng.my.id
                  </a>
                  .
                </p>
              )}
              <p className="text-sm leading-relaxed text-muted">
                This page can be printed or saved as PDF using the Print / Save PDF button.
              </p>
              <SocialLinks links={settings.connect?.links} />
              <div className="flex flex-wrap gap-3 print:hidden">
                <Link to="/" className={actionSecondary}>
                  Back to Home
                </Link>
                <a href="/#Contact" className={actionPrimary}>
                  Contact Me
                </a>
              </div>
            </section>

            <section className="space-y-3 border-t border-line pt-6">
              <h2 className="font-display text-2xl font-bold tracking-tight2 text-ink">
                Related links
              </h2>
              <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                {relatedLinks.map((link) => (
                  <li key={link.href}>
                    {link.href.startsWith("/#") ? (
                      <a href={link.href} className={relatedLinkClass}>
                        {link.label}
                      </a>
                    ) : (
                      <Link to={link.href} className={relatedLinkClass}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </section>
            </div>
          </main>
        </div>
      </div>
      <Footer />
    </>
  );
}
