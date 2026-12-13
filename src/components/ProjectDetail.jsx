import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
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
import Swal from "sweetalert2";
import { toSlug } from "../utils/slug";
import { prepareProjects, isProjectPublished } from "../utils/projects";
import { responsiveImageProps } from "../utils/imageUpload";
import { api } from "../api";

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
  <p className="flex items-center gap-3 text-xs uppercase font-medium leading-none tracking-tighter text-quiet">
    <span className="h-px w-6 bg-line" aria-hidden="true" />
    {children}
  </p>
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
      <dt className="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Total Teknologi</dt>
      <dd className="mt-1 text-2xl font-medium tabular-nums text-ink">
        {project?.TechStack?.length || 0}
      </dd>
    </div>
    <div className="p-4">
      <dt className="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Fitur Utama</dt>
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
      title: "Source Code Private",
      text: "Maaf, source code untuk proyek ini bersifat privat.",
      confirmButtonText: "Mengerti",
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
  "inline-flex h-11 items-center gap-2 border border-line px-5 text-sm font-medium text-muted transition-colors duration-200 ease-craft hover:border-ink/40 hover:text-ink";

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
      section.scrollIntoView({ behavior: "smooth" });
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
      <Helmet>
        <title>Project Tidak Ditemukan | Maceng</title>
        <meta name="robots" content="noindex, follow" />
      </Helmet>
      <StatusScreen
        code="404"
        title="Project tidak ditemukan"
        description={
          <>
            Tautan dengan alamat{" "}
            <span className="text-ink break-all">{slug}</span> tidak cocok dengan
            project mana pun. Mungkin tautannya salah ketik, atau projectnya sudah
            tidak ada lagi.
          </>
        }
        actions={
          <>
            <Link to="/" className={actionPrimary}>
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Kembali ke Home</span>
            </Link>
            <button type="button" onClick={goToProjects} className={actionSecondary}>
              <Layers className="w-4 h-4" aria-hidden="true" />
              <span>Lihat Semua Project</span>
            </button>
          </>
        }
      />
    </>
  );
};

const ProjectLoadError = ({ onRetry }) => (
  <>
    <Helmet>
      <title>Gagal Memuat Project | Maceng</title>
      <meta name="robots" content="noindex, follow" />
    </Helmet>
    <StatusScreen
      code="Error"
      title="Gagal memuat project"
      description="Kami tidak bisa mengambil data project dari server. Periksa koneksi internetmu, lalu coba lagi."
      actions={
        <>
          <button type="button" onClick={onRetry} className={actionPrimary}>
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Coba Lagi</span>
          </button>
          <Link to="/" className={actionSecondary}>
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Home</span>
          </Link>
        </>
      }
    />
  </>
);

const ProjectDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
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
        console.error("Gagal memuat project dari API:", error.message);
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
          Memuat project
        </p>
      </div>
    );
  }

  const projectUrl = `https://maceng.my.id/project/${toSlug(project.Title)}`;
  const metaDescription = project.Description
    ? project.Description.slice(0, 155)
    : `Project ${project.Title} oleh Maceng, Front-End Web Developer.`;
  const absoluteImg = project.Img
    ? project.Img.startsWith("http")
      ? project.Img
      : `https://maceng.my.id${project.Img.startsWith("/") ? "" : "/"}${project.Img}`
    : "https://maceng.my.id/Meta.jpg";
  const structuredData = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.Title,
    description: project.Description || "",
    url: projectUrl,
    image: absoluteImg,
    keywords: project.TechStack,
    author: {
      "@type": "Person",
      name: "Maceng",
      url: "https://maceng.my.id",
    },
  });
  const hasCaseStudy = Boolean(project.Problem || project.Role || project.Impact);

  return (
    <>
      <Helmet>
        <title>{project.Title} | Maceng</title>
        <meta name="description" content={metaDescription} />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={projectUrl} />
        <meta property="og:title" content={`${project.Title} | Maceng`} />
        <meta property="og:description" content={metaDescription} />
        <meta property="og:url" content={projectUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={absoluteImg} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${project.Title} | Maceng`} />
        <meta name="twitter:description" content={metaDescription} />
        <meta name="twitter:image" content={absoluteImg} />
        <script type="application/ld+json">{structuredData}</script>
      </Helmet>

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
              <span>Projects</span>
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
                    <span>Live Demo</span>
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
                    <span>Github</span>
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
                  <p className="text-sm text-quiet">Belum ada teknologi yang dicatat.</p>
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
                  <SectionLabel>Case Study</SectionLabel>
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
                          <span>Result</span>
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
                  <p className="text-sm text-quiet">Belum ada fitur yang dicatat.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProjectDetails;
