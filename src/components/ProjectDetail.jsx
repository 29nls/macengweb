import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ExternalLink,
  Github,
  Code2,
  ChevronRight,
  Layers,
  Home,
  RefreshCw,
  Target,
  UserCheck,
  TrendingUp,
} from "lucide-react";
import Swal from "sweetalert2/dist/sweetalert2.esm.js";
import "sweetalert2/dist/sweetalert2.min.css";
import { toSlug } from "../utils/slug";
import { prepareProjects, isProjectPublished } from "../utils/projects";
import { responsiveImageProps } from "../utils/imageUpload";
import { api } from "../api";
import SeoHead from "./SeoHead";
import useSiteSettings from "../site/settingsStore";
import { getPageMeta, TECH_NOTES } from "../site/seoMeta";
import { HOME_SERVICES, HOME_STANDARDS, PROJECT_CTA } from "../site/homeContent";

const RELATED_LINKS = [
  { href: "/#Portofolio", label: "Project portfolio" },
  { href: "/about", label: "About Maceng" },
  { href: "/cv", label: "CV and experience" },
  { href: "/#Contact", label: "Contact Me" },
  { href: "/", label: "Home" },
];

const relatedLinkClass =
  "inline-flex min-h-11 min-w-11 items-center justify-center text-accent underline decoration-accent/40 underline-offset-4 hover:text-accentbright";

const CACHE_KEY = "projects";

const findProjectBySlug = (projects, slug) =>
  (Array.isArray(projects) ? projects : [])
    .filter(isProjectPublished)
    .find((project) => toSlug(project.Title) === slug);

const readCachedProjects = () => {
  try {
    return prepareProjects(JSON.parse(localStorage.getItem(CACHE_KEY)));
  } catch {
    return [];
  }
};

const enhanceProject = (project) => ({
  ...project,
  Features: project.Features || [],
  TechStack: project.TechStack || [],
});

const SectionLabel = ({ children }) => (
  <h2 className="flex items-center gap-3 text-xs uppercase font-medium leading-none tracking-tighter text-quiet">
    <span className="h-px w-6 bg-line" aria-hidden="true" />
    {children}
  </h2>
);

const TechBadge = ({ tech }) => (
  <span className="inline-flex items-center gap-1.5 border border-line px-2.5 py-1 text-xs uppercase font-medium leading-none tracking-tighter text-muted">
    <Code2 className="w-3 h-3 text-quiet" aria-hidden="true" />
    {tech}
  </span>
);

const FeatureItem = ({ feature }) => (
  <li className="flex items-start gap-3 border-b border-line-soft py-2.5 last:border-0">
    <span className="mt-1.5 h-1 w-1 shrink-0 bg-quiet" aria-hidden="true" />
    <span className="text-sm text-muted">{feature}</span>
  </li>
);

const ProjectStats = ({ project }) => (
  <dl className="grid grid-cols-2 divide-x divide-line border border-line bg-surface">
    <div className="p-4">
      <dt className="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Total Technologies</dt>
      <dd className="mt-1 text-2xl font-medium tabular-nums text-ink">
        {project?.TechStack?.length || 0}
      </dd>
    </div>
    <div className="p-4">
      <dt className="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Key Features</dt>
      <dd className="mt-1 text-2xl font-medium tabular-nums text-ink">
        {project?.Features?.length || 0}
      </dd>
    </div>
  </dl>
);

const handleGithubClick = (githubLink) => {
  if (githubLink === "Private") {
    Swal.fire({
      icon: "info",
      title: "Private Source Code",
      text: "Sorry, this project's source code is private.",
      confirmButtonText: "Got it",
      confirmButtonColor: "#0a66c2",
      background: "#ffffff",
      color: "#191919",
    });
    return false;
  }
  return true;
};

const actionPrimary =
  "inline-flex h-11 items-center gap-2 border border-accent px-5 text-sm font-medium text-accent transition-colors duration-200 ease-craft hover:bg-accentbright hover:border-accentbright hover:text-white";

const actionSecondary =
  "inline-flex h-11 items-center gap-2 border border-line-control px-5 text-sm font-medium text-muted transition-colors duration-200 ease-craft hover:border-ink/70 hover:text-ink";

const StatusScreen = ({ code, title, description, actions }) => (
  <div className="flex min-h-screen items-center justify-center bg-surface px-[3%]">
    <div className="w-full max-w-2xl border border-line bg-surface p-8 text-center space-y-5">
      {code && (
        <p className="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">{code}</p>
      )}
      <h1 className="text-2xl md:text-3xl font-medium tracking-tightest text-ink">{title}</h1>
      <p className="text-sm text-muted leading-relaxed">{description}</p>
      {actions && <div className="flex flex-wrap items-center justify-center gap-3 pt-2">{actions}</div>}
    </div>
  </div>
);

const scrollToPortfolioSection = () => {
  let attempts = 0;
  const timer = setInterval(() => {
    const section = document.querySelector("#Portofolio");
    if (section) {
      clearInterval(timer);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      section.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    } else if (++attempts > 120) {
      clearInterval(timer);
    }
  }, 100);
};

const ProjectNotFound = ({ slug }) => {
  const navigate = useNavigate();

  const goToProjects = () => {
    navigate("/");
    scrollToPortfolioSection();
  };

  return (
    <>
      <SeoHead
        title="Project Not Found | Maceng"
        description="The project link does not match any published project on maceng.my.id."
        canonical={null}
        robots="noindex, follow"
        jsonLd={null}
      />
      <StatusScreen
        code="404"
        title="Project not found"
        description={
          <>
            The link{" "}
            <span className="text-ink break-all">{slug}</span> does not match any
            project. The address may be mistyped, or the project may no longer
            exist.
          </>
        }
        actions={
          <>
            <Link to="/" className={actionPrimary}>
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
            <button type="button" onClick={goToProjects} className={actionSecondary}>
              <Layers className="w-4 h-4" aria-hidden="true" />
              <span>View All Projects</span>
            </button>
          </>
        }
      />
    </>
  );
};

const ProjectLoadError = ({ onRetry }) => (
  <>
    <SeoHead
      title="Failed to Load Project | Maceng"
      description="Project data failed to load from the maceng.my.id server. Try reloading the page."
      canonical={null}
      robots="noindex, follow"
      jsonLd={null}
    />
    <StatusScreen
      code="Error"
      title="Failed to load project"
      description="We could not fetch project data from the server. Check your internet connection and try again."
      actions={
        <>
          <button type="button" onClick={onRetry} className={actionPrimary}>
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Try Again</span>
          </button>
          <Link to="/" className={actionSecondary}>
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </>
      }
    />
  </>
);

const ProjectDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const settings = useSiteSettings();
  const [project, setProject] = useState(null);
  const [status, setStatus] = useState("loading");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
    let cancelled = false;

    const cachedProject = findProjectBySlug(readCachedProjects(), slug);
    setProject(cachedProject ? enhanceProject(cachedProject) : null);
    setStatus(cachedProject ? "ready" : "loading");

    const loadProject = async () => {
      try {
        const data = await api.get("/api/projects");
        if (cancelled) return;

        const projects = prepareProjects(data || []);
        localStorage.setItem(CACHE_KEY, JSON.stringify(projects));
        window.dispatchEvent(new Event("portfolioDataUpdated"));

        const freshProject = findProjectBySlug(projects, slug);
        if (freshProject) {
          setProject(enhanceProject(freshProject));
          setStatus("ready");
        } else {
          setStatus("notfound");
        }
      } catch (error) {
        console.error("Failed to load project from API:", error.message);
        if (cancelled) return;
        if (!cachedProject) setStatus("error");
      }
    };

    loadProject();

    return () => {
      cancelled = true;
    };
  }, [slug, reloadKey]);

  if (status === "notfound") {
    return <ProjectNotFound slug={slug} />;
  }

  if (status === "error") {
    return <ProjectLoadError onRetry={() => setReloadKey((key) => key + 1)} />;
  }

  if (status !== "ready" || !project) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <p className="text-xs uppercase font-medium leading-none tracking-tighter text-quiet" role="status">
          Loading project
        </p>
      </div>
    );
  }

  const meta = getPageMeta("project", { settings, project });
  const hasCaseStudy = Boolean(project.Problem || project.Role || project.Impact);

  return (
    <>
      <SeoHead {...meta} siteName={settings.brand.siteName} />

      <div className="min-h-screen bg-surface px-[3%] lg:px-[14%]">
        <div className="py-10 md:py-16 space-y-10">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (window.history.state?.idx > 0) {
                  navigate(-1);
                } else {
                  navigate("/");
                  scrollToPortfolioSection();
                }
              }}
              className={actionSecondary}
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back</span>
            </button>
            <div className="flex items-center gap-2 text-xs uppercase font-medium leading-none tracking-tighter text-quiet">
              <span>Project</span>
              <ChevronRight className="w-3 h-3" aria-hidden="true" />
              <span className="truncate text-muted">{project.Title}</span>
            </div>
          </div>

          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-3xl md:text-[44px] md:leading-[1.05] font-medium leading-heading tracking-tighter text-ink">
                  {project.Title}
                </h1>
                <div className="h-px w-16 bg-accent" aria-hidden="true" />
              </div>

              <p className="max-w-prose text-base text-muted leading-relaxed">
                {project.Description}
              </p>

              <ProjectStats project={project} />

              <div className="flex flex-wrap gap-3">
                {project.Link && (
                  <a
                    href={project.Link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={actionPrimary}
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    <span>Open Demo</span>
                  </a>
                )}

                {project.Github && (
                  <a
                    href={project.Github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={actionSecondary}
                    onClick={(e) => !handleGithubClick(project.Github) && e.preventDefault()}
                  >
                    <Github className="w-4 h-4" aria-hidden="true" />
                    <span>GitHub</span>
                  </a>
                )}
              </div>

              <div className="space-y-3">
                <SectionLabel>Technologies Used</SectionLabel>
                {project.TechStack.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {project.TechStack.map((tech) => (
                      <TechBadge key={tech} tech={tech} />
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-quiet">No technologies recorded yet.</p>
                )}
              </div>

              <div className="space-y-3">
                <SectionLabel>Technical Approach</SectionLabel>
                <p className="text-sm leading-relaxed text-muted">
                  This project went through requirements discussion, page and API structure design, implementation, testing, and release.
                  {project.TechStack.length > 0 &&
                    ` Technologies recorded for this project: ${project.TechStack.join(", ")}.`}
                </p>
                {project.TechStack.filter((tech) => TECH_NOTES[tech]).length > 0 && (
                  <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
                    {project.TechStack.filter((tech) => TECH_NOTES[tech]).map((tech) => (
                      <li key={tech}>
                        <span className="text-ink">{tech}</span>: {TECH_NOTES[tech]}.
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="space-y-8">
              {project.Img && (
                <div className="overflow-hidden border border-line">
                  <img
                    {...responsiveImageProps(project.Img)}
                    alt={project.Title}
                    decoding="async"
                    width={1280}
                    height={720}
                    className="w-full object-cover"
                  />
                </div>
              )}

              {hasCaseStudy && (
                <div className="space-y-4">
                  <SectionLabel>Project Context</SectionLabel>
                  <dl className="divide-y divide-line border border-line bg-surface">
                    {project.Problem && (
                      <div className="p-5 space-y-2">
                        <dt className="flex items-center gap-2 text-xs uppercase font-medium leading-none tracking-tighter text-quiet">
                          <Target className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Challenge</span>
                        </dt>
                        <dd className="text-sm text-muted leading-relaxed">{project.Problem}</dd>
                      </div>
                    )}
                    {project.Role && (
                      <div className="p-5 space-y-2">
                        <dt className="flex items-center gap-2 text-xs uppercase font-medium leading-none tracking-tighter text-quiet">
                          <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>My Role</span>
                        </dt>
                        <dd className="text-sm text-muted leading-relaxed">{project.Role}</dd>
                      </div>
                    )}
                    {project.Impact && (
                      <div className="p-5 space-y-2">
                        <dt className="flex items-center gap-2 text-xs uppercase font-medium leading-none tracking-tighter text-quiet">
                          <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Outcome</span>
                        </dt>
                        <dd className="text-sm text-muted leading-relaxed">{project.Impact}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}

              <div className="space-y-3">
                <SectionLabel>Key Features</SectionLabel>
                {project.Features.length > 0 ? (
                  <ul className="border border-line bg-surface px-5">
                    {project.Features.map((feature) => (
                      <FeatureItem key={feature} feature={feature} />
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-quiet">No features recorded yet.</p>
                )}
              </div>
            </div>
          </div>

          <section className="space-y-3 border-t border-line pt-10">
            <h2 className="font-display text-2xl font-bold tracking-tight2 text-ink">
              Quality and accessibility
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              Standards I apply when working on this project:
            </p>
            <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
              {HOME_STANDARDS.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="space-y-3 border-t border-line pt-10">
            <h2 className="font-display text-2xl font-bold tracking-tight2 text-ink">
              What can be learned or reused
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              The {project.Title} project can serve as a reference if you want to build an application with similar needs. Reusable parts:
            </p>
            <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
              {project.TechStack.length > 0 && (
                <li>
                  Technology stack: {project.TechStack.join(", ")}. The role of each technology is explained in the Technical Approach section.
                </li>
              )}
              {project.Features.length > 0 && (
                <li>
                  The key feature list on this page can serve as an initial scope reference, then be adapted to your needs.
                </li>
              )}
              <li>
                The same workflow can be applied to other projects: discuss requirements, design the structure, implement, test, then release.
              </li>
            </ul>
          </section>

          <section className="space-y-6 border-t border-line pt-10">
            <div className="space-y-3">
              <p className="flex items-center gap-3 font-display text-xs font-extrabold uppercase leading-none tracking-tight2 text-quiet">
                <span className="h-px w-6 bg-line" aria-hidden="true" />
                {PROJECT_CTA.label}
              </p>
              <h2 className="font-display text-2xl font-black uppercase leading-heading tracking-tighter text-ink md:text-[32px]">
                {PROJECT_CTA.title}
              </h2>
              <p className="max-w-2xl text-base leading-relaxed text-muted">{PROJECT_CTA.intro}</p>
            </div>
            <ul className="grid gap-3 text-sm leading-relaxed text-muted sm:grid-cols-2">
              {HOME_SERVICES.items.map((item) => (
                <li key={item} className="border border-line bg-surface-deep p-4">
                  {item}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3">
              <a href="/#Contact" className={actionPrimary}>
                Contact Me
              </a>
              <a href="/cv" className={actionSecondary}>
                View CV
              </a>
              <Link to="/about" className={actionSecondary}>
                About Me
              </Link>
            </div>
          </section>

          <section className="space-y-3 border-t border-line pt-10">
            <h2 className="font-display text-2xl font-bold tracking-tight2 text-ink">
              Related links
            </h2>
            <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
              {RELATED_LINKS.map((link) => (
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
      </div>
    </>
  );
};

export default ProjectDetails;
