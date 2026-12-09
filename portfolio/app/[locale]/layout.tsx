import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { Analytics } from "@/components/Analytics";
import { CookieConsent } from "@/components/CookieConsent";
import { Footer } from "@/components/Footer";
import { AmbientField } from "@/components/AmbientField";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { isLocale, routing } from "@/i18n/routing";
import { inter, jetbrains, plexCondensed } from "@/lib/fonts";
import { languageAlternates, localePath, localeTags, site } from "@/lib/site";

// Dark is the default theme. The server renders class="dark"; this only
// switches to light when the visitor chose it explicitly.
const themeScript = `(function(){try{if(localStorage.getItem("np-theme")==="light")document.documentElement.classList.remove("dark");}catch(e){}})();`;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const pageUrl = localePath(locale);

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: pageUrl,
      languages: languageAlternates(),
    },
    openGraph: {
      title: t("title"),
      description: t("description"),
      url: pageUrl,
      siteName: site.brand,
      locale: localeTags[locale] ?? "it_IT",
      type: "website",
      // Social preview: the landing page itself (public/og.jpg, 1200×630)
      images: [{ url: "/og.jpg", width: 1200, height: 630, alt: `${site.brand} — ${site.role}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
      images: ["/og.jpg"],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();
  const t = await getTranslations("nav");

  return (
    <html
      lang={locale}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`dark ${plexCondensed.variable} ${inter.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full font-sans text-fg">
        <NextIntlClientProvider messages={messages}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[80] focus:bg-acc focus:px-4 focus:py-2 focus:text-acc-ink"
          >
            {t("skip")}
          </a>
          <AmbientField />
          <Header />
          {/* overflow-x: clip here (not on body, where mobile browsers ignore it): decorative canvases may bleed past the edge without widening the page */}
          <main id="main" className="overflow-x-clip">
            {children}
          </main>
          <Footer />
          <JsonLd />
          <Analytics />
          <CookieConsent />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
