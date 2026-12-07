import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/Reveal";
import { SectionHeader } from "@/components/SectionHeader";

export async function Notes() {
  const t = await getTranslations("notes");
  const items = t.raw("items") as { date: string; title: string; text: string }[];

  return (
    <section id="notes" className="grid-lines scroll-mt-24 border-t border-line py-24 md:py-32">
      <div className="wrap">
        <Reveal>
          <SectionHeader index={6} kicker={t("kicker")} title={t("title")} lead={t("lead")} />
        </Reveal>
        {/* phones: swipe row; desktop: three columns */}
        <div className="snap-row mt-12 gap-6 md:grid md:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <div key={item.title} className="h-full">
              <article className="flex h-full flex-col border-t-2 border-fg pt-5">
                <div className="flex items-center justify-between">
                  <time className="label">{item.date}</time>
                  <span className="label text-acc">N.0{index + 1}</span>
                </div>
                <h3 className="h-card mt-5 text-fg">{item.title}</h3>
                <p className="mt-3 flex-1 leading-relaxed text-fg-2">{item.text}</p>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
