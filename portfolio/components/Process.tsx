import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/Reveal";
import { SectionHeader } from "@/components/SectionHeader";

export async function Process() {
  const t = await getTranslations("process");
  const steps = t.raw("steps") as { title: string; text: string }[];

  return (
    <section id="method" className="grid-lines scroll-mt-24 border-t border-line py-24 md:py-32">
      <div className="wrap">
        <Reveal>
          <SectionHeader index={4} kicker={t("kicker")} title={t("title")} lead={t("lead")} />
        </Reveal>
        {/* Each step "powers on" as it crosses the viewport (scroll-driven CSS, see globals.css) */}
        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((step, index) => (
            <li key={step.title} className="step relative">
              <div className="relative h-[3px] bg-line-2" aria-hidden>
                <span className="step-meter absolute inset-0 bg-acc" />
              </div>
              <div className="mt-5 flex items-baseline justify-between">
                <p className="font-display text-6xl font-semibold leading-none text-fg/90">0{index + 1}</p>
                <p className="label">
                  {t("kicker")} {index + 1}/{steps.length}
                </p>
              </div>
              <h3 className="h-card mt-6 text-fg">{step.title}</h3>
              <p className="mt-3 leading-relaxed text-fg-2">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
