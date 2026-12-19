import { ExternalLink } from "lucide-react";
import { socialIcon } from "../site/socialIcons";
import { validSocialLinks } from "../site/seoMeta";

const SocialLinks = ({ links = [] }) => {
  const visible = validSocialLinks(links);

  if (visible.length === 0) return null;

  return (
    <div className="w-full space-y-5">
      <h3 className="flex items-center gap-2 text-xs uppercase font-medium leading-none tracking-tighter text-quiet">
        <span className="h-px w-6 bg-line" aria-hidden="true" />
        Connect
      </h3>

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {visible.map((link) => {
          const Icon = socialIcon(link.name);
          return (
            <li key={link.name}>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full items-center justify-between gap-3 border border-line-control bg-surface px-4 py-3.5 transition-colors duration-200 ease-craft hover:border-ink/70 hover:bg-surface-deep"
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 text-quiet" aria-hidden="true" />
                  <span className="flex min-w-0 flex-col">
                    <span className="text-sm text-ink">{link.label || link.name}</span>
                    {link.handle && (
                      <span className="truncate text-xs text-quiet">{link.handle}</span>
                    )}
                  </span>
                </span>
                <ExternalLink className="h-4 w-4 text-quiet group-hover:text-accent" aria-hidden="true" />
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default SocialLinks;
