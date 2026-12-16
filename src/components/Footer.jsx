import { ExternalLink } from "lucide-react";
import useSiteSettings from "../site/settingsStore";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const siteName = useSiteSettings().brand.siteName;

  return (
    <footer className="border-t border-line bg-surface px-[3%] py-10 lg:px-[14%]">
      {siteName && (
        <p className="font-display text-[clamp(2.6rem,9vw,8rem)] font-black uppercase leading-[0.9] tracking-tighter text-ink">
          {siteName}
        </p>
      )}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-6">
        <p className="text-xs text-quiet">
          &copy; {currentYear}
          {siteName ? ` ${siteName}` : ""}. Semua hak dilindungi.
        </p>
        <a
          href="https://maceng.my.id"
          className="group inline-flex h-11 items-center gap-1.5 text-xs text-quiet transition-colors duration-200 hover:text-ink"
        >
          <span className="relative">
            maceng.my.id
            <span
              aria-hidden="true"
              className="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-100 bg-ink transition-transform duration-300 ease-craft group-hover:scale-x-0"
            />
            <span
              aria-hidden="true"
              className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-accentbright transition-transform delay-100 duration-300 ease-craft group-hover:scale-x-100"
            />
          </span>
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
};

export default Footer;
