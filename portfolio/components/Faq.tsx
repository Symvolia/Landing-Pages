import { getTranslations } from "next-intl/server";
import { SectionHeader } from "@/components/SectionHeader";
import { site } from "@/lib/site";

export async function Faq() {
  const t = await getTranslations("faq");
  const items = t.raw("items") as { q: string; a: string }[];
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
    url: site.url,
  };

  return (
    <section id="faq" className="scroll-mt-24 border-t border-line bg-bg-2/55 py-24 md:py-32">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
      <div className="wrap">
        <SectionHeader index={7} kicker={t("kicker")} title={t("title")} />
        <div className="mt-10 divide-y divide-line-2 border-y border-line-2">
          {items.map((item, index) => (
            <details key={item.q} className="group">
              <summary className="flex min-h-16 cursor-pointer list-none items-center gap-5 py-5 marker:content-none [&::-webkit-details-marker]:hidden">
                <span className="label text-acc">Q.0{index + 1}</span>
                <span className="h-card flex-1 text-fg transition-colors group-hover:text-acc">{item.q}</span>
                <span
                  className="grid h-8 w-8 shrink-0 place-items-center border border-line-2 font-mono text-fg-2 transition-transform duration-300 group-open:rotate-45 group-open:border-acc group-open:text-acc"
                  aria-hidden
                >
                  +
                </span>
              </summary>
              <p className="max-w-3xl pb-6 leading-relaxed text-fg-2 sm:pl-[4.25rem]">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
