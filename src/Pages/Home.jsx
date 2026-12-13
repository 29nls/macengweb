import { useMemo, memo } from "react"
import { Helmet } from "react-helmet-async"
import { useReducedMotion } from "framer-motion"
import { BlurText } from "../components/ui/ShinyText"
import HeroCanvas from "../components/HeroCanvas"
import useSiteSettings from "../site/settingsStore"
import { socialIcon } from "../site/socialIcons"

const MainTitle = memo(({ top, bottom }) => (
  <h1 className="font-display uppercase leading-[0.92] tracking-tighter text-ink">
    {top && (
          <span className="block text-[clamp(2.6rem,5.5vw,5rem)] font-black leading-[0.92]">
        <BlurText text={top} />
      </span>
    )}
    {bottom && (
          <span className="mt-2 block text-[clamp(2.3rem,4.8vw,4.4rem)] font-black uppercase leading-[0.92] tracking-tighter text-accent">
        {bottom}
      </span>
    )}
  </h1>
));
MainTitle.displayName = "MainTitle";

const TechStack = memo(({ tech }) => (
  <span className="hidden items-center rounded-chip border border-line px-3 py-1 text-xs uppercase font-medium leading-none tracking-tighter text-muted sm:inline-flex">
    {tech}
  </span>
));
TechStack.displayName = "TechStack";

const SocialLink = memo(({ icon: Icon, link, label }) => (
  <a
    href={link}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={label}
    className="inline-flex h-11 w-11 items-center justify-center rounded-panel border border-line text-muted transition-colors duration-200 ease-craft hover:border-ink/40 hover:text-ink"
  >
    <Icon className="w-4 h-4" aria-hidden="true" />
  </a>
));
SocialLink.displayName = "SocialLink";

const Home = () => {
  const reduced = useReducedMotion();
  const settings = useSiteSettings();
  const hero = settings.hero;
  const connectLinks = settings.connect.links;
  const roles = useMemo(() => (Array.isArray(hero.roles) ? hero.roles : []), [hero.roles]);
  const techStack = useMemo(
    () => (Array.isArray(hero.techStack) ? hero.techStack : []),
    [hero.techStack],
  );
  const socialLinks = useMemo(
    () => (Array.isArray(connectLinks) ? connectLinks : []).filter((link) => link.url),
    [connectLinks],
  );

  const githubUrl = useMemo(
    () =>
      socialLinks.find(
        (link) => link.name === "GitHub" && /^https:\/\/(www\.)?github\.com\//i.test(link.url || ""),
      )?.url,
    [socialLinks],
  );

  const ramps = useMemo(
    () => [
      { key: "recruiter", label: "Rekruter", action: "Lihat CV", href: "/cv" },
      { key: "client", label: "Klien", action: "Kirim brief", href: "#Contact" },
      ...(githubUrl
        ? [{ key: "collab", label: "Kolaborator", action: "GitHub", href: githubUrl, external: true }]
        : []),
    ],
    [githubUrl],
  );

  return (
    <>
      <Helmet>
        <title>{settings.brand.siteName} | Frontend Web Developer</title>
        <meta name="description" content={hero.tagline || `${settings.brand.siteName}, Front-End Web Developer.`} />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://maceng.my.id" />
        <meta property="og:title" content={`${settings.brand.siteName} | Frontend Web Developer`} />
        <meta property="og:description" content={hero.tagline || `${settings.brand.siteName}, Front-End Web Developer.`} />
        <meta property="og:url" content="https://maceng.my.id" />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          name: settings.brand.siteName,
          jobTitle: "Frontend Developer",
          url: "https://maceng.my.id",
          sameAs: socialLinks.map((link) => link.url),
        })}</script>
      </Helmet>

      <section
        className="relative flex min-h-screen items-center overflow-hidden bg-surface px-[3%] lg:px-[14%]"
        id="Home"
        tabIndex={-1}
        style={{ outline: "none" }}
      >
        <HeroCanvas />
        <div className="relative z-10 grid w-full gap-12 py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:items-center">
          <div className="space-y-8">
            {hero.eyebrow && (
              <p className="font-display text-xs font-extrabold uppercase leading-none tracking-tight2 text-quiet">{hero.eyebrow}</p>
            )}

            <MainTitle top={hero.titleTop} bottom={hero.titleBottom} />

            {roles.length > 0 && (
              <p className="border-l border-line pl-3 text-sm text-muted">{roles.join(" / ")}</p>
            )}

            {hero.tagline && (
              <p className="max-w-xl text-lg leading-snug text-ink sm:text-xl">{hero.tagline}</p>
            )}

            {techStack.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {techStack.map((tech) => (
                  <TechStack key={tech} tech={tech} />
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#Portofolio"
                className="inline-flex h-11 items-center justify-center rounded-full border border-accent bg-accent px-6 text-sm font-semibold text-white transition-colors duration-200 ease-craft hover:bg-accentbright hover:text-white"
              >
                Lihat Proyek
              </a>
            </div>

            {ramps.length > 0 && (
              <nav aria-label="Jalur cepat" className="flex flex-wrap items-center gap-x-6 border-t border-line pt-2">
                {ramps.map((item) => (
                  <a
                    key={item.key}
                    href={item.href}
                    {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group inline-flex min-h-11 items-center gap-2 text-xs uppercase leading-none tracking-tight2 transition-colors duration-200 ease-craft"
                  >
                    <span className="text-quiet">{item.label}</span>
                    <span className="text-quiet/60" aria-hidden="true">/</span>
                    <span className="text-accent group-hover:text-accentbright">{item.action}</span>
                  </a>
                ))}
              </nav>
            )}

            {socialLinks.length > 0 && (
              <div className="hidden gap-3 sm:flex">
                {socialLinks.map((link) => (
                  <SocialLink
                    key={link.name}
                    icon={socialIcon(link.name)}
                    link={link.url}
                    label={link.label || link.name}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="relative w-full overflow-hidden rounded-panel border border-line">
            <video
              poster="Animation1-poster.jpg"
              width={800}
              height={800}
              autoPlay={!reduced}
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="Developer Animation"
              className="h-auto w-full object-cover"
            >
              <source src="Animation1.webm" type="video/webm" />
              <source src="Animation1.mp4" type="video/mp4" />
            </video>
          </div>
        </div>
      </section>
    </>
  );
};

export default memo(Home);
