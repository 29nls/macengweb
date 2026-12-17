import { HOME_PROCESS, HOME_SERVICES, HOME_STANDARDS } from "../site/homeContent";

const SectionLabel = ({ children }) => (
  <p className="flex items-center gap-3 font-display text-xs font-extrabold uppercase leading-none tracking-tight2 text-quiet">
    <span className="h-px w-6 bg-line" aria-hidden="true" />
    {children}
  </p>
);

const titleClass =
  "max-w-3xl font-display text-3xl font-black uppercase leading-heading tracking-tighter text-ink sm:text-4xl sm:leading-heading lg:text-[44px] lg:leading-[1.05]";

export function ServicesSection() {
  return (
    <section id={HOME_SERVICES.id} className="border-t border-line bg-surface px-[3%] py-20 text-ink lg:px-[14%]">
      <div className="space-y-8">
        <div className="space-y-4">
          <SectionLabel>{HOME_SERVICES.label}</SectionLabel>
          <h2 className={titleClass}>{HOME_SERVICES.title}</h2>
          <p className="max-w-2xl text-base leading-relaxed text-muted">{HOME_SERVICES.intro}</p>
        </div>
        <ul className="grid gap-3 text-sm leading-relaxed text-muted sm:grid-cols-2 lg:grid-cols-3">
          {HOME_SERVICES.items.map((item) => (
            <li key={item} className="border border-line bg-surface-deep p-5">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function ProcessSection() {
  return (
    <section id={HOME_PROCESS.id} className="border-t border-line bg-surface px-[3%] py-20 text-ink lg:px-[14%]">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start">
        <div className="space-y-4">
          <SectionLabel>{HOME_PROCESS.label}</SectionLabel>
          <h2 className={titleClass}>{HOME_PROCESS.title}</h2>
        </div>
        <ol className="divide-y divide-line border-y border-line">
          {HOME_PROCESS.steps.map((step, index) => (
            <li key={step.title} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-4 py-5">
              <span className="font-display text-sm font-extrabold tabular-nums leading-none text-accent" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-ink">{step.title}</h3>
                <p className="text-sm leading-relaxed text-muted sm:text-base">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function StandardsSection() {
  return (
    <section id={HOME_STANDARDS.id} className="border-t border-line bg-surface px-[3%] py-20 text-ink lg:px-[14%]">
      <div className="space-y-8">
        <div className="space-y-4">
          <SectionLabel>{HOME_STANDARDS.label}</SectionLabel>
          <h2 className={titleClass}>{HOME_STANDARDS.title}</h2>
        </div>
        <ul className="grid gap-x-10 gap-y-4 border-t border-line pt-6 text-base leading-relaxed text-muted sm:grid-cols-2">
          {HOME_STANDARDS.items.map((item) => (
            <li key={item} className="border-b border-line-soft pb-4">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
