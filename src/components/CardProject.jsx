import { useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, ArrowRight } from "lucide-react";
import { toSlug } from "../utils/slug";
import { responsiveImageProps } from "../utils/imageUpload";

const CardProject = ({ Img, Title, Description, Link: ProjectLink, id, featured = false }) => {
  const slug = toSlug(Title);
  const [imgOk, setImgOk] = useState(true);
  const hasImg = Boolean(Img && imgOk);

  const handleLiveDemo = (e) => {
    if (!ProjectLink) {
      e.preventDefault();
    }
  };

  const handleDetails = (e) => {
    if (!id || !slug) {
      e.preventDefault();
    }
  };

  const actions = (
    <div className="flex items-center justify-between gap-3 border-t border-line-soft pt-4">
      {ProjectLink ? (
        <a
          href={ProjectLink}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleLiveDemo}
          className="inline-flex h-11 items-center gap-2 text-sm text-accent transition-colors duration-200 ease-craft hover:text-accentbright"
        >
          <span>Open Demo</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      ) : (
        <span className="text-sm text-quiet">Live demo not available yet</span>
      )}

      {id && slug ? (
        <Link
          to={`/project/${slug}`}
          onClick={handleDetails}
          className="inline-flex h-11 items-center gap-2 text-sm text-muted transition-colors duration-200 ease-craft hover:text-ink"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      ) : (
        <span className="text-sm text-quiet">Project details not available yet</span>
      )}
    </div>
  );

  return (
    <article
      className={`group w-full border border-line bg-surface transition-colors duration-200 ease-craft hover:border-ink/40 ${
        featured && hasImg ? "grid lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]" : ""
      }`}
    >
      {hasImg && (
        <div className={`overflow-hidden border-b border-line ${featured ? "lg:border-b-0 lg:border-r" : ""}`}>
          <img
            {...responsiveImageProps(Img)}
            alt={Title}
            loading="lazy"
            decoding="async"
            width={1280}
            height={featured ? 800 : 640}
            onError={() => setImgOk(false)}
            className={`w-full object-cover ${featured ? "aspect-[16/10]" : "aspect-[16/8]"}`}
          />
        </div>
      )}

      {featured ? (
        <div className="flex flex-col justify-between gap-6 p-6 sm:p-8">
          <div className="space-y-3">
            <h3 className="text-xl font-medium tracking-tight2 text-ink sm:text-2xl">{Title}</h3>
            <p className="text-sm leading-relaxed text-muted sm:text-base">{Description}</p>
          </div>
          {actions}
        </div>
      ) : (
        <div className="p-5 space-y-4">
          <h3 className="text-lg font-medium tracking-tight2 text-ink">{Title}</h3>
          <p className="text-sm text-muted leading-relaxed line-clamp-2">{Description}</p>
          {actions}
        </div>
      )}
    </article>
  );
};

export default CardProject;
