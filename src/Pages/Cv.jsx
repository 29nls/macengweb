import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Printer, ExternalLink, Globe, Code2, Award, Briefcase, GraduationCap } from "lucide-react";
import { api } from "../api";
import { prepareProjects } from "../utils/projects";
import { toSlug } from "../utils/slug";
import useSiteSettings from "../site/settingsStore";
import SeoHead from "../components/SeoHead";
import Footer from "../components/Footer";
import SocialLinks from "../components/SocialLinks";
import { getPageMeta, TECH_SUMMARY } from "../site/seoMeta";

const relatedLinks = [
  { href: "/about", label: "Tentang Maceng" },
  { href: "/#Portofolio", label: "Portofolio proyek" },
  { href: "/#Contact", label: "Kontak" },
  { href: "/privacy-policy", label: "Kebijakan Privasi" },
  { href: "/terms-of-service", label: "Syarat dan Ketentuan" },
  { href: "/", label: "Beranda" },
];

const SectionLabel = ({ children }) => (
  <h2 className="flex items-center gap-3 text-xs uppercase font-medium leading-none tracking-tighter text-quiet">
    <span className="h-px w-6 bg-line" aria-hidden="true" />
    {children}
  </h2>
);

const actionPrimary =
  "inline-flex h-11 items-center justify-center border border-accent px-5 text-sm font-medium text-accent transition-colors duration-200 ease-craft hover:bg-accentbright hover:border-accentbright hover:text-white";

const actionSecondary =
  "inline-flex h-11 items-center justify-center border border-line px-5 text-sm font-medium text-muted transition-colors duration-200 ease-craft hover:border-ink/40 hover:text-ink";

const relatedLinkClass =
  "inline-flex min-h-11 min-w-11 items-center justify-center text-accent underline decoration-accent/40 underline-offset-4 hover:text-accentbright";

export default function CvPage() {
  const settings = useSiteSettings();
  const cv = settings.cv;
  const meta = useMemo(() => getPageMeta("cv", { settings }), [settings]);
  const [projects, setProjects] = useState([]);
  const [certCount, setCertCount] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
    let cancelled = false;

    try {
      const cachedProjects = JSON.parse(localStorage.getItem("projects") || "[]");
      if (Array.isArray(cachedProjects) && cachedProjects.length > 0) {
        setProjects(prepareProjects(cachedProjects));
      }
      const cachedCerts = JSON.parse(localStorage.getItem("certificates") || "[]");
      if (Array.isArray(cachedCerts)) setCertCount(cachedCerts.length);
    } catch {
      // cache korup: biarkan fetch di bawah mengisi ulang
    }

    Promise.all([api.get("/api/projects"), api.get("/api/certificates")])
      .then(([pData, cData]) => {
        if (cancelled) return;
        setProjects(prepareProjects(pData || []));
        setCertCount(Array.isArray(cData) ? cData.length : 0);
      })
      .catch(() => {
        // biarkan cache terpakai kalau API gagal
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const featuredProjects = projects.slice(0, 4);
  const skills = Array.isArray(cv.skills) ? cv.skills.filter((g) => g.items?.length > 0) : [];
  const experience = cv.experience || {};
  const education = cv.education || {};
  const bullets = Array.isArray(experience.bullets) ? experience.bullets : [];
  const contactEmail = settings.connect?.contactEmail;

  return (
    <>
      <SeoHead {...meta} siteName={settings.brand.siteName} />

      <div className="min-h-screen bg-surface px-[3%] py-10 lg:px-[14%]">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <Link
              to="/"
              className="inline-flex h-11 items-center gap-2 border border-line px-4 text-xs uppercase font-medium leading-none tracking-tighter text-muted transition-colors duration-200 ease-craft hover:border-ink/40 hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kembali</span>
            </Link>

            <div className="flex items-center gap-2.5">
              {cv.archiveUrl && (
                <a
                  href={cv.archiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 border border-line px-4 text-xs uppercase font-medium leading-none tracking-tighter text-muted transition-colors duration-200 ease-craft hover:border-ink/40 hover:text-ink"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Arsip Sertifikat</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-11 items-center gap-2 border border-accent px-4 text-xs uppercase font-medium leading-none tracking-tighter text-accent transition-colors duration-200 ease-craft hover:bg-accentbright hover:border-accentbright hover:text-white"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cetak / Simpan PDF</span>
              </button>
            </div>
          </div>

          <main id="main-content">
            <div id="cv-sheet" className="space-y-8 border border-line bg-surface p-6 sm:p-10">
            <header className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
              <div>
                <h1 className="text-3xl font-medium tracking-tightest text-ink sm:text-4xl">
                  {settings.brand.siteName}
                </h1>
                <p className="mt-1 text-sm text-muted">Front-End Web Developer, Teknik Informatika</p>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted">
                <a href="https://maceng.my.id" className="inline-flex h-11 items-center gap-1.5 hover:text-ink transition-colors">
                  <Globe className="h-3.5 w-3.5 text-quiet" aria-hidden="true" />
                  maceng.my.id
                </a>
              </div>
            </header>

            {cv.summary && (
              <section className="space-y-3">
                <SectionLabel>Profil</SectionLabel>
                {settings.about?.heading && (
                  <p className="text-sm font-medium text-ink">{settings.about.heading}</p>
                )}
                <p className="text-sm leading-relaxed text-muted">{cv.summary}</p>
                {settings.about?.summary && (
                  <p className="text-sm leading-relaxed text-muted">{settings.about.summary}</p>
                )}
                {settings.about?.quote && (
                  <blockquote className="border-l border-accent pl-4 text-sm italic text-muted">
                    {settings.about.quote}
                  </blockquote>
                )}
                <p className="text-sm leading-relaxed text-muted">
                  Fokus kerja: antarmuka React, dashboard admin, REST API, serta optimasi metadata dan aksesibilitas.
                </p>
                {settings.techstack?.items?.length > 0 && (
                  <p className="text-sm leading-relaxed text-muted">
                    Bahasa yang dipakai di repositori publik: {settings.techstack.items.map((item) => item.label).join(", ")}.
                  </p>
                )}
              </section>
            )}

            {skills.length > 0 && (
              <section className="space-y-4">
                <SectionLabel>Keahlian Teknis</SectionLabel>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {skills.map((group) => (
                    <div key={group.group} className="cv-card space-y-2 border border-line p-4">
                      <h3 className="text-xs uppercase font-medium leading-none tracking-tighter text-ink">{group.group}</h3>
                      <ul className="space-y-1">
                        {group.items.map((item) => (
                          <li key={item} className="cv-chip text-xs text-muted">
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-muted">{TECH_SUMMARY}</p>
              </section>
            )}

            <section className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {experience.role && (
                <div className="space-y-3">
                  <SectionLabel>
                    <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                    Pengalaman
                  </SectionLabel>
                  <div className="cv-card space-y-2 border border-line p-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-sm font-medium text-ink">{experience.role}</h3>
                      {experience.period && (
                        <span className="text-xs tabular-nums text-quiet">{experience.period}</span>
                      )}
                    </div>
                    {experience.org && <p className="text-xs text-quiet">{experience.org}</p>}
                    {bullets.length > 0 && (
                      <ul className="space-y-1 text-xs leading-relaxed text-muted">
                        {bullets.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {education.school && (
                <div className="space-y-3">
                  <SectionLabel>
                    <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                    Pendidikan
                  </SectionLabel>
                  <div className="cv-card space-y-3 border border-line p-4">
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-sm font-medium text-ink">{education.school}</h3>
                        {education.status && (
                          <span className="text-xs text-quiet">{education.status}</span>
                        )}
                      </div>
                      {education.note && (
                        <p className="mt-1 text-xs leading-relaxed text-muted">{education.note}</p>
                      )}
                    </div>
                    <div className="flex items-start gap-2 border-t border-line-soft pt-3 text-xs text-muted">
                      <Award className="mt-0.5 h-3.5 w-3.5 shrink-0 text-quiet" aria-hidden="true" />
                      <span>
                        {certCount > 0
                          ? `${certCount} sertifikat kursus terdaftar di arsip portofolio.`
                          : "Belum ada sertifikat yang terdaftar."}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </section>

            <section className="space-y-4">
              <SectionLabel>
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                Proyek Pilihan
              </SectionLabel>
              {featuredProjects.length === 0 ? (
                <p className="text-xs text-quiet">Proyek yang sudah terbit akan tampil di sini.</p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {featuredProjects.map((project) => {
                    const slug = toSlug(project.Title);
                    return (
                      <article key={project.id} className="cv-card flex h-full flex-col gap-2 border border-line p-4">
                        <h3 className="text-sm font-medium text-ink">{project.Title}</h3>
                        {project.Description && (
                          <p className="text-sm leading-relaxed text-muted">
                            {project.Description}
                          </p>
                        )}
                        {project.Impact && (
                          <p className="text-sm leading-relaxed text-muted">
                            <span className="font-medium text-ink">Dampak:</span> {project.Impact}
                          </p>
                        )}
                        {project.TechStack?.length > 0 && (
                          <p className="cv-chip text-[11px] text-quiet">
                            {project.TechStack.slice(0, 5).join(", ")}
                          </p>
                        )}
                        {slug && (
                          <div className="mt-auto flex justify-end pt-1 print:hidden">
                            <Link
                              to={`/project/${slug}`}
                              className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center text-xs text-accent hover:text-accentbright"
                            >
                              Detail
                            </Link>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="space-y-3 border-t border-line pt-6">
              <SectionLabel>Cara Membaca Arsip Sertifikat</SectionLabel>
              {cv.archiveUrl ? (
                <>
                  <p className="text-sm leading-relaxed text-muted">
                    Tautan atau tombol Arsip Sertifikat di bagian atas halaman membuka folder Google Drive berisi sertifikat kursus di tab baru. Gunakan tautan tersebut untuk melihat berkas asli atau mengunduhnya. Jumlah sertifikat yang tercatat di portofolio ditampilkan di bagian Pendidikan di atas.
                  </p>
                  <p className="text-sm leading-relaxed text-muted">
                    Selain arsip Drive, sertifikat yang sudah diunggah lewat dashboard tampil di tab Sertifikat pada bagian portofolio halaman utama. Jika ada tautan arsip yang tidak dapat dibuka, sampaikan melalui email kontak agar dapat diperiksa.
                  </p>
                </>
              ) : (
                <p className="text-sm leading-relaxed text-muted">
                  Arsip sertifikat eksternal belum ditautkan di halaman ini. Sertifikat yang sudah diunggah lewat dashboard tampil di tab Sertifikat pada bagian portofolio halaman utama, dan jumlahnya tercatat di bagian Pendidikan di atas.
                </p>
              )}
            </section>

            <section className="space-y-3 border-t border-line pt-6">
              <SectionLabel>Kontak</SectionLabel>
              {contactEmail && (
                <p className="text-sm leading-relaxed text-muted">
                  Email:{" "}
                  <a
                    href={`mailto:${contactEmail}`}
                    className="text-accent underline decoration-accent/40 underline-offset-4 hover:text-accentbright"
                  >
                    {contactEmail}
                  </a>
                  . Portofolio:{" "}
                  <a
                    href="https://maceng.my.id"
                    className="text-accent underline decoration-accent/40 underline-offset-4 hover:text-accentbright"
                  >
                    maceng.my.id
                  </a>
                  .
                </p>
              )}
              <p className="text-sm leading-relaxed text-muted">
                Halaman ini dapat dicetak atau disimpan sebagai PDF melalui tombol Cetak / Simpan PDF.
              </p>
              <SocialLinks links={settings.connect?.links} />
              <div className="flex flex-wrap gap-3 print:hidden">
                <Link to="/" className={actionSecondary}>
                  Kembali ke beranda
                </Link>
                <a href="/#Contact" className={actionPrimary}>
                  Hubungi saya
                </a>
              </div>
            </section>

            <section className="space-y-3 border-t border-line pt-6">
              <h2 className="font-display text-2xl font-bold tracking-tight2 text-ink">
                Tautan terkait
              </h2>
              <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                {relatedLinks.map((link) => (
                  <li key={link.href}>
                    {link.href.startsWith("/#") ? (
                      <a href={link.href} className={relatedLinkClass}>
                        {link.label}
                      </a>
                    ) : (
                      <Link to={link.href} className={relatedLinkClass}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </section>
            </div>
          </main>
        </div>
      </div>
      <Footer />
    </>
  );
}
