import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { localePath } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/privacy", "/cookies", "/legal"];

  return routing.locales.flatMap((locale) =>
    paths.map((path) => ({
      url: localePath(locale, path),
      lastModified: new Date(),
      changeFrequency: path === "" ? "monthly" : "yearly",
      priority: path === "" ? (locale === routing.defaultLocale ? 1 : 0.8) : 0.4,
    })),
  );
}
