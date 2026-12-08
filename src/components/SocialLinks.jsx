import { Linkedin, Github, Instagram, Youtube, ExternalLink } from "lucide-react";

const SOCIAL_LINKS = [
  {
    name: "Instagram",
    label: "Instagram",
    handle: "@maceng",
    icon: Instagram,
    url: "https://discord.com/users/879164703878807612",
  },
  {
    name: "YouTube",
    label: "YouTube",
    handle: "@maceng",
    icon: Youtube,
    url: "https://discord.com/users/879164703878807612",
  },
  {
    name: "GitHub",
    label: "GitHub",
    handle: "@Maceng",
    icon: Github,
    url: "https://discord.com/users/879164703878807612",
  },
];

const SocialLinks = () => {
  return (
    <div className="w-full space-y-4">
      <h3 className="flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-quiet">
        <span className="h-px w-6 bg-line" aria-hidden="true" />
        Connect
      </h3>

      <ul className="divide-y divide-line border border-line">
        <li>
          <a
            href="https://discord.com/users/879164703878807612"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-3 px-4 py-3 transition-colors duration-200 ease-craft hover:bg-surface-deep"
          >
            <span className="flex items-center gap-3">
              <Linkedin className="w-4 h-4 text-quiet" aria-hidden="true" />
              <span className="flex flex-col">
                <span className="text-sm text-ink">Discord</span>
                <span className="text-xs text-quiet">Let&apos;s connect</span>
              </span>
            </span>
            <ExternalLink className="w-4 h-4 text-quiet group-hover:text-accent" aria-hidden="true" />
          </a>
        </li>

        {SOCIAL_LINKS.map(({ name, label, handle, icon: Icon, url }) => (
          <li key={name}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 px-4 py-3 transition-colors duration-200 ease-craft hover:bg-surface-deep"
            >
              <span className="flex items-center gap-3">
                <Icon className="w-4 h-4 text-quiet" aria-hidden="true" />
                <span className="flex min-w-0 flex-col">
                  <span className="text-sm text-ink">{label}</span>
                  <span className="truncate text-xs text-quiet">{handle}</span>
                </span>
              </span>
              <ExternalLink className="w-4 h-4 text-quiet group-hover:text-accent" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SocialLinks;
