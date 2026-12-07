import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/Reveal";
import { SectionHeader } from "@/components/SectionHeader";

export async function Intro() {
  const t = await getTranslations("intro");
  const specs = t.raw("specs") as string[];
  const methods = t.raw("methods") as { title: string; text: string }[];

  return (
    <section id="about" className="grid-lines scroll-mt-24 py-24 md:py-32">
      <div className="wrap">
        <Reveal>
          <SectionHeader index={1} kicker={t("kicker")} title={t("title")} />
        </Reveal>

        <div className="mt-10 grid gap-12 lg:grid-cols-[1.5fr_1fr]">
          <Reveal>
            <div className="max-w-2xl space-y-5 text-[1.0625rem] leading-[1.7] text-fg-2">
              {(t.raw("bio") as string[]).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <p className="border-l-2 border-acc pl-5">
                <span className="font-semibold text-fg">{t("togetherTitle")}</span> {t("together")}
              </p>
              <div className="pt-3">
                <a href="#contact" className="btn btn-primary btn-arrow" data-venom>
                  {t("formCta")}
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <aside className="crop border border-line bg-surface p-6">
              <h3 className="label">{t("specsTitle")}</h3>
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {specs.map((spec, index) => (
                  <li key={spec} className="flex items-center gap-4 py-3 font-display text-lg font-semibold text-fg">
                    <span className="label text-acc">{String(index + 1).padStart(2, "0")}</span>
                    {spec}
                  </li>
                ))}
              </ul>
            </aside>
          </Reveal>
        </div>

        <div className="mt-16 grid border-l border-t border-line md:grid-cols-3">
          {methods.map((method, index) => (
            <Reveal key={method.title} delay={index * 80} className="h-full">
              <article className="h-full border-b border-r border-line p-6 transition-colors duration-300 hover:bg-surface">
                <p className="label">
                  <span className="text-acc">M.0{index + 1}</span>
                </p>
                <h3 className="h-card mt-6 text-fg">{method.title}</h3>
                <p className="mt-3 leading-relaxed text-fg-2">{method.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
