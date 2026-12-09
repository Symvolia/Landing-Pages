import { getTranslations } from "next-intl/server";
import { CookieSettingsButton } from "@/components/CookieConsent";
import { Logo } from "@/components/Logo";
import { Newsletter } from "@/components/Newsletter";
import { Link } from "@/i18n/navigation";
import { site } from "@/lib/site";

export async function Footer() {
  const t = await getTranslations("footer");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-bg-2/55 text-fg-2">
      <div className="ruler" aria-hidden />
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="flex items-center gap-3 font-display text-lg font-semibold uppercase tracking-[0.04em] text-fg">
            <Logo className="h-9 w-9 shrink-0" />
            {site.brand}
          </p>
          <p className="mt-3 max-w-md text-sm leading-relaxed">{t("note")}</p>
          <Newsletter />
        </div>
        <div className="flex flex-col gap-6 md:items-end">
          <ul className="flex gap-2">
            {[
              { href: site.linkedin, label: "LinkedIn", text: "in", external: true },
              { href: site.github, label: "GitHub", text: "GH", external: true },
              { href: `mailto:${site.email}`, label: "Email", text: "@", external: false },
            ].map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  aria-label={item.label}
                  {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="grid h-11 w-11 place-items-center border border-line-2 font-mono text-xs text-fg transition-colors hover:border-acc hover:bg-acc hover:text-acc-ink"
                >
                  {item.text}
                </a>
              </li>
            ))}
          </ul>
          <div className="label flex flex-col gap-2 md:items-end">
            <p>
              © {year} {site.name}. {t("rights")}
            </p>
            <nav aria-label={t("legalNav")} className="flex flex-wrap gap-x-5 gap-y-2 md:justify-end">
              {(["privacy", "cookies", "legal"] as const).map((page) => (
                <Link key={page} href={`/${page}`} className="text-fg-2 underline-offset-4 hover:text-acc hover:underline">
                  {t(page)}
                </Link>
              ))}
              <CookieSettingsButton label={t("cookieSettings")} />
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
