"use client";

import { FormEvent, useState } from "react";
import { useTranslations } from "next-intl";
import { site } from "@/lib/site";

export function Newsletter() {
  const t = useTranslations("newsletter");
  const [error, setError] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(t("error"));
      return;
    }
    setError("");
    const subject = encodeURIComponent("Newsletter");
    const body = encodeURIComponent(email);
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mt-10 max-w-md border-t border-line-2 pt-6">
      <h3 className="h-card text-fg">{t("title")}</h3>
      <p className="mt-2 text-sm leading-relaxed text-fg-2">{t("text")}</p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="newsletter-email">
          {t("placeholder")}
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder={t("placeholder")}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "newsletter-error" : undefined}
          className="field min-w-0 flex-1"
        />
        <button type="submit" className="btn btn-primary shrink-0">
          {t("submit")}
        </button>
      </div>
      <p id="newsletter-error" className="mt-2 min-h-5 text-sm text-err" aria-live="polite">
        {error}
      </p>
    </form>
  );
}
