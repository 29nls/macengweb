import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SeoHead from "../components/SeoHead";
import useSiteSettings from "../site/settingsStore";
import { getPageMeta } from "../site/seoMeta";
import {
  renderAboutContent,
  renderPrivacyContent,
  renderTermsContent,
} from "../site/seoFallback";

const CONTENT = {
  about: renderAboutContent,
  privacy: renderPrivacyContent,
  terms: renderTermsContent,
};

function InfoPage({ page }) {
  const settings = useSiteSettings();
  const [data, setData] = useState({ projects: [], certificates: [] });
  const meta = useMemo(() => getPageMeta(page, { settings }), [page, settings]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (page !== "about") return undefined;
    let cancelled = false;
    Promise.all([
      fetch("/api/projects").then((res) => (res.ok ? res.json() : [])),
      fetch("/api/certificates").then((res) => (res.ok ? res.json() : [])),
    ])
      .then(([projects, certificates]) => {
        if (cancelled) return;
        setData({
          projects: Array.isArray(projects) ? projects : [],
          certificates: Array.isArray(certificates) ? certificates : [],
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [page]);

  const html = useMemo(
    () =>
      CONTENT[page]({
        settings,
        ...(page === "about" ? data : {}),
      }),
    [page, settings, data],
  );

  return (
    <>
      <SeoHead {...meta} siteName={settings.brand?.siteName || "Maceng"} />
      <Navbar />
      <div className="pt-14">
        <main id="main-content" tabIndex={-1}>
          <div dangerouslySetInnerHTML={{ __html: html }} />
        </main>
      </div>
      <Footer />
    </>
  );
}

export default InfoPage;
