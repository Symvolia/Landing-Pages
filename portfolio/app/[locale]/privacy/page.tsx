import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { languageAlternates, localePath } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "privacy" });
  const pageUrl = localePath(locale, "/privacy");

  return {
    title: t("title"),
    description: t("lead"),
    alternates: {
      canonical: pageUrl,
      languages: languageAlternates("/privacy"),
    },
    openGraph: {
      title: t("title"),
      description: t("lead"),
      url: pageUrl,
      type: "website",
      images: [{ url: "/og.jpg", width: 1200, height: 630 }],
    },
  };
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("privacy");
  const back = await getTranslations("notFound");
  const sections = t.raw("sections") as { title: string; text: string }[];

  return (
    <article className="mx-auto w-full max-w-[760px] px-6 py-20">
      <p className="label text-acc">{t("title")}</p>
      <h1 className="h-section mt-5 text-fg">{t("title")}</h1>
      <p className="lead mt-5">{t("lead")}</p>
      <div className="mt-10 space-y-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="h-card text-fg">{section.title}</h2>
            <p className="mt-2 leading-relaxed text-fg-2">{section.text}</p>
          </section>
        ))}
      </div>
      <Link href="/" className="btn btn-primary mt-12">
        {back("back")}
      </Link>
    </article>
  );
}
