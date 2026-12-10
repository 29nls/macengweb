import { useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, ArrowRight } from "lucide-react";
import { toSlug } from "../utils/slug";
import { responsiveImageProps } from "../utils/imageUpload";

const CardProject = ({ Img, Title, Description, Link: ProjectLink, id }) => {
  const slug = toSlug(Title);
  const [imgOk, setImgOk] = useState(true);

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

  return (
    <article className="group w-full border border-line bg-surface transition-colors duration-200 ease-craft hover:border-ink/40">
      {Img && imgOk && (
        <div className="overflow-hidden border-b border-line">
          <img
            {...responsiveImageProps(Img)}
            alt={Title}
            loading="lazy"
            decoding="async"
            width={1280}
            height={640}
            onError={() => setImgOk(false)}
            className="w-full aspect-[16/8] object-cover"
          />
        </div>
      )}

      <div className="p-5 space-y-4">
        <h3 className="text-lg font-medium tracking-tight2 text-ink">{Title}</h3>

        <p className="text-sm text-muted leading-relaxed line-clamp-2">{Description}</p>

        <div className="flex items-center justify-between gap-3 border-t border-line-soft pt-4">
          {ProjectLink ? (
            <a
              href={ProjectLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleLiveDemo}
              className="inline-flex h-11 items-center gap-2 text-sm text-accentbright transition-colors duration-200 ease-craft hover:text-accent-warm"
            >
              <span>Live Demo</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          ) : (
            <span className="text-sm text-quiet">Demo Not Available</span>
          )}

          {id && slug ? (
            <Link
              to={`/project/${slug}`}
              onClick={handleDetails}
              className="inline-flex h-11 items-center gap-2 text-sm text-muted transition-colors duration-200 ease-craft hover:text-ink"
            >
              <span>Details</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          ) : (
            <span className="text-sm text-quiet">Details Not Available</span>
          )}
        </div>
      </div>
    </article>
  );
};

export default CardProject;
