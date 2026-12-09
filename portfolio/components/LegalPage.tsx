import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { languageAlternates, localePath } from "@/lib/site";

type Namespace = "privacy" | "cookies" | "legal";
type Section = { title: string; text: string };

/** Shared metadata for the privacy, cookie and legal pages. */
export async function legalMetadata(locale: string, namespace: Namespace): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace });
  const path = `/${namespace}`;
  const pageUrl = localePath(locale, path);

  return {
    title: t("title"),
    description: t("lead"),
    alternates: { canonical: pageUrl, languages: languageAlternates(path) },
    openGraph: {
      title: t("title"),
      description: t("lead"),
      url: pageUrl,
      type: "website",
      images: [{ url: "/og.jpg", width: 1200, height: 630 }],
    },
  };
}

/** Shared layout: label, title, lead, sections (blank line = new paragraph), updated date. */
export async function LegalPage({ namespace }: { namespace: Namespace }) {
  const t = await getTranslations(namespace);
  const common = await getTranslations("legalCommon");
  const back = await getTranslations("notFound");
  const sections = t.raw("sections") as Section[];

  return (
    <article className="mx-auto w-full max-w-[760px] px-6 py-20">
      <p className="label text-acc">{common("label")}</p>
      <h1 className="h-section mt-5 text-fg">{t("title")}</h1>
      <p className="lead mt-5">{t("lead")}</p>
      <div className="mt-10 space-y-9">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="h-card text-fg">{section.title}</h2>
            {section.text.split("\n\n").map((paragraph, i) => (
              <p key={i} className="mt-2 leading-relaxed whitespace-pre-line text-fg-2">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
      <p className="label mt-12">{common("updated")}</p>
      <nav className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm" aria-label={common("label")}>
        {(["privacy", "cookies", "legal"] as const)
          .filter((page) => page !== namespace)
          .map((page) => (
            <Link key={page} href={`/${page}`} className="text-fg-2 underline-offset-4 hover:text-acc hover:underline">
              {common(page)}
            </Link>
          ))}
      </nav>
      <Link href="/" className="btn btn-primary mt-10">
        {back("back")}
      </Link>
    </article>
  );
}
