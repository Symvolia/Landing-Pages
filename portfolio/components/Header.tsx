"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Logo } from "@/components/Logo";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { site } from "@/lib/site";
import { setSound, sfx } from "@/lib/sound";
import { useSoundOn } from "@/lib/useSound";

const links = [
  ["about", "#about"],
  ["services", "#services"],
  ["work", "#work"],
  ["method", "#method"],
  ["notes", "#notes"],
] as const;

// Section index shown in the header readout ("03 / Lavori").
const sectionIndex: Record<string, string> = {
  about: "01",
  services: "02",
  work: "03",
  method: "04",
  notes: "06",
};

const labels: Record<Locale, string> = {
  it: "IT",
  en: "EN",
  de: "DE",
  pt: "PT",
  es: "ES",
};

function subscribeDark(onStoreChange: () => void) {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

function getDarkSnapshot() {
  return document.documentElement.classList.contains("dark");
}

function getDarkServerSnapshot() {
  return true;
}

export function Header() {
  const t = useTranslations("nav");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const dark = useSyncExternalStore(subscribeDark, getDarkSnapshot, getDarkServerSnapshot);
  const [active, setActive] = useState("");
  const soundOn = useSoundOn();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const ids = links.map(([key]) => key);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0.15, 0.4] },
    );
    ids.forEach((id) => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  function toggleTheme() {
    sfx.tick();
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("np-theme", next ? "dark" : "light");
  }

  function changeLocale(next: string) {
    router.replace(pathname, { locale: next as Locale });
    setOpen(false);
  }

  return (
    <header className={`sticky top-0 border-b border-line bg-bg/85 text-fg backdrop-blur-md ${open ? "z-[70]" : "z-40"}`}>
      <span className="scroll-progress" aria-hidden />
      <div className="wrap flex h-[4.5rem] items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-5">
          <Link href="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
            <Logo className="h-9 w-9 shrink-0" />
            <span className="hidden whitespace-nowrap font-display text-base font-semibold uppercase tracking-[0.04em] sm:inline">{site.brand}</span>
          </Link>
          <p className="label hidden items-center gap-2 whitespace-nowrap border-l border-line pl-5 2xl:flex" aria-hidden>
            <span className="live-dot inline-block h-1.5 w-1.5 bg-acc" />
            {active && sectionIndex[active] ? (
              <span>
                <span className="text-acc">{sectionIndex[active]}</span> / {t(active as (typeof links)[number][0])}
              </span>
            ) : (
              <span>{site.role}</span>
            )}
          </p>
        </div>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
          {links.map(([key, href]) => (
            <a
              key={key}
              href={href}
              aria-current={active === key ? "true" : undefined}
              className={`relative py-2 font-mono text-[0.72rem] uppercase tracking-[0.14em] transition-colors hover:text-acc ${
                active === key
                  ? "text-fg after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-acc"
                  : "text-fg-2"
              }`}
            >
              {t(key)}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="lang">
            {t("language")}
          </label>
          <select
            id="lang"
            value={locale}
            onChange={(event) => changeLocale(event.target.value)}
            className="h-11 rounded-[2px] border border-line-2 bg-bg px-2 font-mono text-xs uppercase tracking-[0.1em] text-fg"
          >
            {routing.locales.map((code) => (
              <option key={code} value={code}>
                {labels[code]}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={toggleTheme}
            aria-pressed={dark}
            className="grid h-11 w-11 place-items-center rounded-[2px] border border-line-2 text-fg-2 transition-colors hover:border-acc hover:text-acc"
          >
            <span className="sr-only">{t("theme")}</span>
            {dark ? <SunIcon /> : <MoonIcon />}
          </button>
          <button
            type="button"
            onClick={() => setSound(!soundOn)}
            aria-pressed={soundOn}
            title={soundOn ? t("soundOn") : t("soundOff")}
            className={`grid h-11 w-11 place-items-center rounded-[2px] border transition-colors hover:border-acc hover:text-acc ${
              soundOn ? "border-acc text-acc" : "border-line-2 text-fg-2"
            }`}
          >
            <span className="sr-only">{t("sound")}</span>
            <SoundIcon on={soundOn} />
          </button>
          <a href="#contact" className="btn btn-primary hidden !min-h-11 sm:inline-flex">
            {t("contact")}
          </a>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-[2px] border border-line-2 lg:hidden"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="sr-only">{open ? t("close") : t("open")}</span>
            <span className="flex w-4 flex-col gap-1" aria-hidden>
              <span className="h-px bg-current" />
              <span className="h-px bg-current" />
              <span className="h-px bg-current" />
            </span>
          </button>
        </div>
      </div>
      {open ? (
        <nav
          className="absolute inset-x-0 top-full z-[70] max-h-[min(24rem,72vh)] overflow-y-auto border-b border-line bg-bg px-4 py-3 shadow-[0_18px_40px_rgba(0,0,0,0.35)] lg:hidden"
          aria-label="Mobile"
        >
          {links.map(([key, href]) => (
            <a
              key={key}
              href={href}
              className="flex min-h-12 items-center gap-4 border-b border-line px-2 font-display text-xl font-semibold text-fg hover:text-acc"
              onClick={() => setOpen(false)}
            >
              <span className="label text-acc">{sectionIndex[key]}</span>
              {t(key)}
            </a>
          ))}
          <a href="#contact" className="btn btn-primary mt-4 w-full" onClick={() => setOpen(false)}>
            {t("contact")}
          </a>
        </nav>
      ) : null}
    </header>
  );
}

function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      {on ? (
        <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      ) : (
        <path d="m16 9.5 5 5m0-5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      )}
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M16 3.2A8.5 8.5 0 1 0 20.8 14 7 7 0 0 1 16 3.2Z" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4 17 7M7 17l-1.6 1.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
