import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  // English first: it is the default for visitors whose browser language is not one of these
  locales: ["en", "it", "de", "pt", "es"],
  defaultLocale: "en",
  localePrefix: "always",
});

export type Locale = (typeof routing.locales)[number];

export function isLocale(value: string): value is Locale {
  return routing.locales.includes(value as Locale);
}
