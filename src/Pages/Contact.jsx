import { ArrowRight } from "lucide-react";
import SocialLinks from "../components/SocialLinks";
import useSiteSettings from "../site/settingsStore";
import { DEFAULT_EMAIL } from "../site/seoMeta";

const ContactPage = () => {
  const settings = useSiteSettings();
  const contactEmail = settings.connect?.contactEmail || DEFAULT_EMAIL;
  const hireHref = `mailto:${contactEmail}?subject=${encodeURIComponent("Project or role inquiry")}`;

  return (
    <section className="border-t border-line bg-surface px-[3%] py-20 lg:px-[14%]">
      <div className="space-y-12">
        <div className="space-y-4">
          <p className="flex items-center gap-3 font-display text-xs font-extrabold uppercase leading-none tracking-tight2 text-quiet">
            <span className="h-px w-6 bg-line" aria-hidden="true" />
            Contact
          </p>
          <h2 className="font-display text-3xl font-black uppercase leading-heading tracking-tighter sm:text-4xl sm:leading-heading lg:text-[44px] lg:leading-[1.05]">
            Contact Me
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Have a question or an opportunity in mind? Email me and I will get back to you.
          </p>
        </div>

        <div id="Contact" className="space-y-10">
          <div className="rounded-panel border border-accent bg-accent px-7 py-10 sm:px-12 sm:py-14">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
              <div className="max-w-lg space-y-3">
                <p className="font-display text-[clamp(1.75rem,3.6vw,3.25rem)] font-black uppercase leading-[0.98] tracking-tighter text-white">
                  Let&apos;s work together.
                </p>
                <p className="text-sm leading-relaxed text-white sm:text-base">
                  Share the scope and timeline, and I will take it from there.
                </p>
              </div>

              <a
                href={hireHref}
                className="group inline-flex min-h-14 w-full shrink-0 items-center justify-center gap-3 rounded-full border border-surface-deep bg-surface-deep px-9 text-lg font-bold tracking-tight2 text-accent transition-colors duration-200 ease-craft hover:bg-surface sm:w-auto sm:px-10 sm:text-xl"
                style={{ outlineColor: "#ffffff", outlineOffset: "4px" }}
              >
                <span>Hire Me!</span>
                <ArrowRight
                  className="h-5 w-5 transition-transform duration-200 ease-craft group-hover:translate-x-1 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>

          <div className="border-t border-line pt-8">
            <SocialLinks links={settings.connect?.links} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactPage;
