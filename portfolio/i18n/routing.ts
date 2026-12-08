import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  // English first: the language every visitor starts in
  locales: ["en", "it", "de", "pt", "es"],
  defaultLocale: "en",
  // Everyone starts in English and switches language from the menu:
  // no redirect based on the browser's Accept-Language or a saved cookie
  localeDetection: false,
  localePrefix: "always",
});

export type Locale = (typeof routing.locales)[number];

export function isLocale(value: string): value is Locale {
  return routing.locales.includes(value as Locale);
}
