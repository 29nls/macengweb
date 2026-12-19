import { memo, useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { FileText, Code } from "lucide-react"
import useSiteSettings from "../site/settingsStore"

const SectionLabel = memo(({ children }) => (
  <p className="flex items-center gap-3 font-display text-xs font-extrabold uppercase leading-none tracking-tight2 text-quiet">
    <span className="h-px w-6 bg-line" aria-hidden="true" />
    {children}
  </p>
));
SectionLabel.displayName = "SectionLabel";

const ProfileImage = memo(({ src, thumb, alt }) => {
  const [imgOk, setImgOk] = useState(true);

  useEffect(() => {
    setImgOk(true);
  }, [src]);

  if (!imgOk) {
    return (
      <div className="flex h-72 w-72 items-center justify-center border border-dashed border-line text-xs uppercase font-medium leading-none tracking-tighter text-quiet sm:h-80 sm:w-80">
        Photo unavailable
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

const AboutPage = () => {
  const settings = useSiteSettings();
  const about = settings.about;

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
                className="inline-flex h-11 items-center justify-center gap-2 border border-line-control px-5 text-sm font-medium text-muted transition-colors duration-200 ease-craft hover:border-ink/70 hover:text-ink"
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
              alt={`Profile photo of ${settings.brand.siteName}`}
            />
          )}
        </div>
      </div>
    </section>
  );
};

export default memo(AboutPage);
