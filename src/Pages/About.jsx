import { memo, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { FileText, Code, Award, Globe } from "lucide-react"
import usePortfolioCounts from "../hooks/usePortfolioCounts"
import useSiteSettings from "../site/settingsStore"
import SpotlightCard from "../components/ui/SpotlightCard"

const SectionLabel = memo(({ children }) => (
  <p className="flex items-center gap-3 font-display text-xs font-extrabold uppercase leading-none tracking-tight2 text-quiet">
    <span className="h-px w-6 bg-line" aria-hidden="true" />
    {children}
  </p>
));
SectionLabel.displayName = "SectionLabel";

const ProfileImage = memo(({ src, thumb, alt }) => {
  const [imgOk, setImgOk] = useState(true);

  if (!imgOk) {
    return (
      <div className="flex h-72 w-72 items-center justify-center border border-dashed border-line text-xs uppercase font-medium leading-none tracking-tighter text-quiet sm:h-80 sm:w-80">
        Photo missing
      </div>
    );
  }

  return (
  <div className="flex items-center justify-end">
    <div className="relative h-72 w-72 overflow-hidden rounded-panel border border-line sm:h-80 sm:w-80">
      <picture>
        {thumb && <source type="image/webp" srcSet={`${thumb} 320w, ${src} 640w`} sizes="(max-width: 640px) 288px, 320px" />}
        <img
          src={src}
          alt={alt}
          width={640}
          height={640}
          className="h-full w-full object-cover"
          loading="lazy"
          decoding="async"
          onError={() => setImgOk(false)}
        />
      </picture>
    </div>
  </div>
  );
});
ProfileImage.displayName = "ProfileImage";

const StatCard = memo(({ icon: Icon, value, label, description }) => (
  <div className="h-full">
    <SpotlightCard className="h-full">
      <div className="flex h-full flex-col justify-between gap-6 p-6">
        <div className="flex items-center justify-between">
          <Icon className="h-5 w-5 text-quiet" aria-hidden="true" />
          <span className="text-3xl font-medium tabular-nums text-ink">{value}</span>
        </div>
        <div className="space-y-1">
          <p className="text-xs uppercase font-medium leading-none tracking-tighter text-muted">{label}</p>
          <p className="text-xs text-quiet">{description}</p>
        </div>
      </div>
    </SpotlightCard>
  </div>
));
StatCard.displayName = "StatCard";

const AboutPage = () => {
  const { projectCount, certificateCount } = usePortfolioCounts();
  const settings = useSiteSettings();
  const about = settings.about;

  const YearExperience = useMemo(() => {
    const startDate = new Date("2021-11-06");
    const today = new Date();
    return (
      today.getFullYear() -
      startDate.getFullYear() -
      (today < new Date(today.getFullYear(), startDate.getMonth(), startDate.getDate()) ? 1 : 0)
    );
  }, []);

  const statsData = useMemo(() => [
    {
      icon: Code,
      value: projectCount,
      label: "Total Projects",
      description: "Published work in the portfolio",
    },
    {
      icon: Award,
      value: certificateCount,
      label: "Certificates",
      description: "Course records from the archive",
    },
    {
      icon: Globe,
      value: YearExperience,
      label: "Years of Experience",
      description: "Since November 2021",
    },
  ], [projectCount, certificateCount, YearExperience]);

  return (
    <section
      className="border-t border-line bg-surface px-[3%] py-20 text-ink lg:px-[14%]"
      id="About"
    >
      <div className="space-y-12">
        <div className="space-y-4">
          <SectionLabel>About</SectionLabel>
          {about.heading && (
            <h2 className="max-w-3xl font-display text-3xl font-black uppercase leading-heading tracking-tighter sm:text-4xl sm:leading-heading lg:text-[44px] lg:leading-[1.05]">
              {about.heading}
            </h2>
          )}
        </div>

        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          <div className="space-y-6">
            {about.summary && (
              <p className="max-w-xl text-base leading-relaxed text-muted">{about.summary}</p>
            )}

            {about.quote && (
              <blockquote className="border-l border-accent pl-4 text-sm italic text-muted">
                {about.quote}
              </blockquote>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                to="/cv"
                className="inline-flex h-11 items-center justify-center gap-2 border border-accent px-5 text-sm font-medium text-accent transition-colors duration-200 ease-craft hover:bg-accentbright hover:border-accentbright hover:text-white"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>View / Download CV</span>
              </Link>
              <a
                href="#Portofolio"
                className="inline-flex h-11 items-center justify-center gap-2 border border-line px-5 text-sm font-medium text-muted transition-colors duration-200 ease-craft hover:border-ink/40 hover:text-ink"
              >
                <Code className="h-4 w-4" aria-hidden="true" />
                <span>View Projects</span>
              </a>
            </div>
          </div>

          {about.photoUrl && (
            <ProfileImage
              src={about.photoUrl}
              thumb={about.photoThumbUrl}
              alt={`Profile ${settings.brand.siteName}`}
            />
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {statsData.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default memo(AboutPage);
