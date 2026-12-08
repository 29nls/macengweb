import { memo, useMemo } from "react"
import { Link } from "react-router-dom"
import { FileText, Code, Award, Globe } from "lucide-react"
import usePortfolioCounts from "../hooks/usePortfolioCounts"
import SpotlightCard from "../components/ui/SpotlightCard"

const SectionLabel = memo(({ children }) => (
  <p className="flex items-center gap-3 text-xs uppercase tracking-[0.16em] text-quiet">
    <span className="h-px w-6 bg-line" aria-hidden="true" />
    {children}
  </p>
));
SectionLabel.displayName = "SectionLabel";

const ProfileImage = memo(() => (
  <div className="flex justify-end items-center">
    <div className="relative w-72 h-72 sm:w-80 sm:h-80 border border-line rounded-panel overflow-hidden">
      <picture>
        <source
          type="image/webp"
          srcSet="/Photo-opt-320w.webp 320w, /Photo-opt.webp 640w"
          sizes="(max-width: 640px) 288px, 320px"
        />
        <img
          src="/Photo-opt.jpg"
          alt="Profile Maceng"
          className="w-full h-full object-cover"
          loading="lazy"
          decoding="async"
        />
      </picture>
    </div>
  </div>
));
ProfileImage.displayName = "ProfileImage";

const StatCard = memo(({ icon: Icon, value, label, description }) => (
  <div className="h-full">
    <SpotlightCard className="h-full">
      <div className="p-6 h-full flex flex-col justify-between gap-6">
        <div className="flex items-center justify-between">
          <Icon className="w-5 h-5 text-quiet" aria-hidden="true" />
          <span className="text-3xl font-semibold text-ink tabular-nums">{value}</span>
        </div>
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.12em] text-muted">{label}</p>
          <p className="text-xs text-quiet">{description}</p>
        </div>
      </div>
    </SpotlightCard>
  </div>
));
StatCard.displayName = "StatCard";

const AboutPage = () => {
  const { projectCount, certificateCount } = usePortfolioCounts();

  const YearExperience = useMemo(() => {
    const startDate = new Date("2021-11-06");
    const today = new Date();
    return (
      today.getFullYear() -
      startDate.getFullYear() -
      (today < new Date(today.getFullYear(), startDate.getMonth(), startDate.getDate()) ? 1 : 0)
    );
  }, []);

  const totalProjects = projectCount;
  const totalCertificates = certificateCount;

  const statsData = useMemo(() => [
    {
      icon: Code,
      value: totalProjects,
      label: "Total Projects",
      description: "Published work in the portfolio",
    },
    {
      icon: Award,
      value: totalCertificates,
      label: "Certificates",
      description: "Course records from the archive",
    },
    {
      icon: Globe,
      value: YearExperience,
      label: "Years of Experience",
      description: "Since November 2021",
    },
  ], [totalProjects, totalCertificates, YearExperience]);

  return (
    <section
      className="bg-surface text-ink px-[5%] lg:px-[10%] py-20 border-t border-line"
      id="About"
    >
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="space-y-4">
          <SectionLabel>About</SectionLabel>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tightest max-w-2xl">
            Saya membangun antarmuka web yang cepat, jelas, dan enak dipakai.
          </h2>
        </div>

        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          <div className="space-y-6">
            <p className="text-base text-muted leading-relaxed max-w-xl">
              Saya adalah mahasiswa Teknik Informatika yang berfokus pada pengembangan Front-End.
              Saya berfokus pada penciptaan pengalaman digital yang menarik dan selalu berupaya
              memberikan solusi terbaik dalam setiap proyek yang saya kerjakan.
            </p>

            <blockquote className="border-l border-accent pl-4 text-sm text-muted italic">
              Leveraging AI as a professional tool, not a replacement.
            </blockquote>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                to="/cv"
                className="inline-flex h-11 items-center justify-center gap-2 border border-accent px-5 text-sm font-medium text-accent transition-colors duration-200 ease-craft hover:border-accent-warm hover:text-accent-warm"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>View / Download CV</span>
              </Link>
              <a
                href="#Portofolio"
                className="inline-flex h-11 items-center justify-center gap-2 border border-line px-5 text-sm font-medium text-muted transition-colors duration-200 ease-craft hover:border-ink/40 hover:text-ink"
              >
                <Code className="w-4 h-4" aria-hidden="true" />
                <span>View Projects</span>
              </a>
            </div>
          </div>

          <ProfileImage />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {statsData.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default memo(AboutPage);
