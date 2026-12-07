import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/Reveal";
import { SectionHeader } from "@/components/SectionHeader";

export async function Services() {
  const t = await getTranslations("services");
  const items = t.raw("items") as { title: string; text: string }[];

  return (
    <section id="services" className="scroll-mt-24 border-t border-line py-24 md:py-32">
      <div className="wrap">
        <Reveal>
          <SectionHeader index={2} kicker={t("kicker")} title={t("title")} lead={t("lead")} />
        </Reveal>
        {/* Rack layout: modules share hairline borders instead of floating cards */}
        <div className="mt-12 grid border-l border-t border-line-2 sm:grid-cols-2">
          {items.map((item, index) => (
            <Reveal key={item.title} delay={index * 70} className="h-full">
              <article className="group relative h-full border-b border-r border-line-2 p-6 transition-colors duration-300 hover:bg-surface sm:p-8">
                <span
                  className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-acc transition-transform duration-500 group-hover:scale-x-100"
                  aria-hidden
                />
                <div className="flex items-center justify-between">
                  <p className="label">
                    <span className="text-acc">S.0{index + 1}</span>
                  </p>
                  <span className="h-2 w-2 border border-line-3 transition-colors group-hover:border-acc group-hover:bg-acc" aria-hidden />
                </div>
                <h3 className="h-card mt-8 text-fg">{item.title}</h3>
                <p className="mt-3 max-w-md leading-relaxed text-fg-2">{item.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
