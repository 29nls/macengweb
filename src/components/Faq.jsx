import { FAQ_ITEMS } from "../site/seoMeta";

export default function Faq() {
  return (
    <section id="FAQ" className="border-t border-line bg-surface px-[3%] py-20 lg:px-[14%]">
      <div className="space-y-8">
        <div className="space-y-4">
          <p className="flex items-center gap-3 font-display text-xs font-extrabold uppercase leading-none tracking-tight2 text-quiet">
            <span className="h-px w-6 bg-line" aria-hidden="true" />
            FAQ
          </p>
          <h2 className="font-display text-3xl font-black uppercase leading-heading tracking-tighter text-ink sm:text-4xl sm:leading-heading lg:text-[44px] lg:leading-[1.05]">
            Pertanyaan yang sering diajukan
          </h2>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {FAQ_ITEMS.map((item) => (
            <article key={item.question} className="border border-line bg-surface-deep p-5">
              <h3 className="text-base font-semibold text-ink">{item.question}</h3>
              <p className="mt-2 text-base leading-relaxed text-muted">{item.answer}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
