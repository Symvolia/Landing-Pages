"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { OPEN_SETTINGS_EVENT, openCookieSettings, readConsent, saveConsent } from "@/lib/consent";

/**
 * Consent banner. Shown only when an analytics tool is configured and no valid
 * choice exists. "Accept" and "Reject" have the same weight (Garante / EDPB guidance).
 */
export function CookieConsent() {
  const t = useTranslations("consent");
  const hasAnalytics = Boolean(process.env.NEXT_PUBLIC_GA_ID);
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Deferred one frame: localStorage only exists in the browser, after hydration.
    const frame = requestAnimationFrame(() => {
      if (hasAnalytics && !readConsent()) setOpen(true);
    });
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_SETTINGS_EVENT, onOpen);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(OPEN_SETTINGS_EVENT, onOpen);
    };
  }, [hasAnalytics]);

  useEffect(() => {
    if (open) panel.current?.focus();
  }, [open]);

  if (!open) return null;

  const choose = (analytics: boolean) => {
    saveConsent(analytics);
    setOpen(false);
  };

  return (
    <div
      ref={panel}
      tabIndex={-1}
      role="dialog"
      aria-modal="false"
      aria-labelledby="consent-title"
      className="fixed inset-x-3 bottom-3 z-[60] max-w-[440px] border border-line-2 bg-bg/95 p-5 text-fg-2 shadow-2xl outline-none backdrop-blur-md sm:left-auto sm:right-5 sm:bottom-5"
    >
      <p id="consent-title" className="label text-acc">
        {t("title")}
      </p>
      <p className="mt-3 text-sm leading-relaxed">
        {t("text")}{" "}
        <Link href="/cookies" className="text-fg underline underline-offset-4 hover:text-acc">
          {t("more")}
        </Link>
      </p>
      <div className="mt-5 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => choose(false)} className="btn btn-ghost justify-center">
          {t("reject")}
        </button>
        <button type="button" onClick={() => choose(true)} className="btn btn-ghost justify-center">
          {t("accept")}
        </button>
      </div>
    </div>
  );
}

/** Footer link that reopens the banner (only rendered when analytics exists). */
export function CookieSettingsButton({ label }: { label: string }) {
  if (!process.env.NEXT_PUBLIC_GA_ID) return null;
  return (
    <button
      type="button"
      onClick={openCookieSettings}
      className="text-left text-fg-2 underline-offset-4 hover:text-acc hover:underline md:text-right"
    >
      {label}
    </button>
  );
}
