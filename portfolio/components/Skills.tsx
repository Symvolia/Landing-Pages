import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/Reveal";
import { SectionHeader } from "@/components/SectionHeader";

export async function Skills() {
  const t = await getTranslations("skills");
  const standards = await getTranslations("standards");
  const groups = t.raw("groups") as { title: string; items: string[] }[];
  const items = standards.raw("items") as { title: string; text: string }[];

  return (
    <section id="skills" className="scroll-mt-24 border-t border-line bg-bg-2/55 py-24 md:py-32">
      <div className="wrap">
        <Reveal>
          <SectionHeader index={5} kicker={t("kicker")} title={t("title")} lead={t("lead")} />
        </Reveal>
        <div className="mt-12 grid grid-cols-2 border-l border-t border-line-2 lg:grid-cols-4">
          {groups.map((group, index) => (
            <Reveal key={group.title} delay={index * 70} className="h-full">
              <article className="h-full border-b border-r border-line-2 p-4 sm:p-6">
                <h3 className="label">
                  <span className="text-acc">{String(index + 1).padStart(2, "0")}</span> / {group.title}
                </h3>
                <ul className="mt-5 space-y-2">
                  {group.items.map((item) => (
                    <li key={item} className="flex items-center gap-2 font-display text-base font-semibold text-fg sm:gap-3 sm:text-lg">
                      <span className="h-px w-3 bg-line-3" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-20">
          <div className="flex items-center gap-4">
            <p className="label whitespace-nowrap">{standards("kicker")}</p>
            <span className="h-px flex-1 bg-line-2" aria-hidden />
          </div>
          <h2 className="h-section mt-6 max-w-3xl text-fg">{standards("title")}</h2>
          <div className="snap-row mt-10 gap-6 md:grid md:grid-cols-2">
            {items.map((item, index) => (
              <article key={item.title} className="crop border border-line bg-surface p-6">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="h-card text-fg">{item.title}</h3>
                  <span className="label flex items-center gap-2 text-ok">
                    <span className="h-1.5 w-1.5 bg-ok" aria-hidden />
                    STD.0{index + 1}
                  </span>
                </div>
                <p className="mt-3 leading-relaxed text-fg-2">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
