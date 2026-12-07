"use client";

import { FormEvent, useState } from "react";
import { useTranslations } from "next-intl";
import { SectionHeader } from "@/components/SectionHeader";
import { VenomButton } from "@/components/VenomButton";
import { site } from "@/lib/site";

type Errors = Partial<Record<"name" | "email" | "type" | "message", string>>;

export function Contact() {
  const t = useTranslations("contact");
  const types = t.raw("types") as string[];
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);
  const [sending, setSending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (String(data.get("company") ?? "").trim()) {
      setSent(true);
      setFailed(false);
      return;
    }

    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const type = String(data.get("type") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const next: Errors = {};
    if (name.length < 2) next.name = t("errors.name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = t("errors.email");
    if (!type) next.type = t("errors.type");
    if (message.length < 12) next.message = t("errors.message");
    setErrors(next);
    if (Object.keys(next).length) {
      setSent(false);
      setFailed(false);
      return;
    }

    setSending(true);
    setSent(false);
    setFailed(false);
    try {
      const response = await fetch(`https://formsubmit.co/ajax/${site.email}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name,
          email,
          message: `${type}\n\n${message}`,
          _subject: `${type} - ${name}`,
          _replyto: email,
          _captcha: "false",
          _template: "box",
        }),
      });
      const result = (await response.json()) as { success?: string | boolean };
      if (!response.ok || (result.success !== "true" && result.success !== true)) {
        setFailed(true);
        return;
      }
      setSent(true);
      form.reset();
      const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
      gtag?.("event", "contact_submit");
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="contact" className="grid-lines scroll-mt-24 border-t border-line py-24 md:py-32">
      <div className="wrap grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <div>
          <SectionHeader index={8} kicker={t("kicker")} title={t("title")} lead={t("subtitle")} />
          <dl className="mt-10 border-t border-line-2 font-mono text-sm">
            <div className="flex items-center justify-between gap-4 border-b border-line-2 py-4">
              <dt className="label">Email</dt>
              <dd>
                <a href={`mailto:${site.email}`} className="text-fg underline decoration-line-3 underline-offset-4 hover:text-acc hover:decoration-acc">
                  {site.email}
                </a>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-line-2 py-4">
              <dt className="label">LinkedIn</dt>
              <dd>
                <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="text-fg hover:text-acc">
                  /in/nicoloperuzzi ↗
                </a>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-line-2 py-4">
              <dt className="label">GitHub</dt>
              <dd>
                <a href={site.github} target="_blank" rel="noopener noreferrer" className="text-fg hover:text-acc">
                  /Symvolia ↗
                </a>
              </dd>
            </div>
          </dl>
        </div>

        <form onSubmit={onSubmit} noValidate className="crop crop-acc relative border border-line-2 bg-surface p-6 sm:p-8">
          <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
            <label htmlFor="company">Company</label>
            <input id="company" name="company" tabIndex={-1} autoComplete="off" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="name" name="name" label={t("name")} error={errors.name} placeholder={t("placeholderName")} />
            <Field
              id="email"
              name="email"
              type="email"
              label={t("email")}
              error={errors.email}
              placeholder={t("placeholderEmail")}
              autoComplete="email"
            />
          </div>
          <div className="mt-5">
            <label htmlFor="type" className="label">
              {t("type")}
            </label>
            <select
              id="type"
              name="type"
              defaultValue=""
              aria-invalid={Boolean(errors.type)}
              aria-describedby={errors.type ? "type-error" : undefined}
              className="field mt-2"
            >
              <option value="" disabled>
                {t("typePlaceholder")}
              </option>
              {types.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {errors.type ? (
              <p id="type-error" className="mt-2 text-sm text-err">
                {errors.type}
              </p>
            ) : null}
          </div>
          <div className="mt-5">
            <label htmlFor="message" className="label">
              {t("message")}
            </label>
            <textarea
              id="message"
              name="message"
              rows={5}
              placeholder={t("placeholderMessage")}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? "message-error" : undefined}
              className="field mt-2"
            />
            {errors.message ? (
              <p id="message-error" className="mt-2 text-sm text-err">
                {errors.message}
              </p>
            ) : null}
          </div>
          <div className="mt-8">
            <VenomButton as="button" type="submit" disabled={sending} label={t("submit").toLowerCase()}>
              {sending ? t("sending") : t("submit")}
            </VenomButton>
          </div>
          <p className="mt-4 min-h-6 text-sm text-ok" aria-live="polite">
            {sent ? t("success") : ""}
          </p>
          <p className="min-h-6 text-sm text-err" aria-live="polite">
            {failed ? t("errors.send") : ""}
          </p>
        </form>
      </div>
    </section>
  );
}

function Field({
  id,
  name,
  label,
  error,
  placeholder,
  type = "text",
  autoComplete,
}: {
  id: string;
  name: string;
  label: string;
  error?: string;
  placeholder: string;
  type?: string;
  autoComplete?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="field mt-2"
      />
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm text-err">
          {error}
        </p>
      ) : null}
    </div>
  );
}
