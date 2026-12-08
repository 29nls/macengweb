import { ExternalLink } from "lucide-react";
import useSiteSettings from "../hooks/useSiteSettings";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const siteName = useSiteSettings().brand.siteName;

  return (
    <footer className="border-t border-line bg-surface px-[5%] py-6 lg:px-[10%]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-quiet">
          &copy; {currentYear}
          {siteName ? ` ${siteName}` : ""}. All rights reserved.
        </p>
        <a
          href="https://maceng.my.id"
          className="inline-flex items-center gap-1.5 text-xs text-quiet transition-colors duration-200 hover:text-ink"
        >
          <span>maceng.my.id</span>
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
};

export default Footer;
