"use client";

import { FormEvent, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { SectionHeader } from "@/components/SectionHeader";
import { VenomButton } from "@/components/VenomButton";
import { site } from "@/lib/site";
import { sfx } from "@/lib/sound";

type Errors = Partial<Record<"name" | "email" | "type" | "message", string>>;

export function Contact() {
  const t = useTranslations("contact");
  const types = t.raw("types") as string[];
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);
  const [sending, setSending] = useState(false);
  // Configurator: three quick choices that pre-write the message
  const needs = t.raw("config.needs") as string[];
  const timings = t.raw("config.timings") as string[];
  const [choice, setChoice] = useState<{ type: string; need: string; timing: string }>({ type: "", need: "", timing: "" });
  const [message, setMessage] = useState("");
  const autoText = useRef("");

  function buildSummary(next: typeof choice) {
    const lines = [
      next.type ? `${t("config.lineType")}: ${next.type}` : "",
      next.need ? `${t("config.lineNeed")}: ${next.need}` : "",
      next.timing ? `${t("config.lineTiming")}: ${next.timing}` : "",
    ].filter(Boolean);
    return lines.length ? `${lines.join("\n")}\n\n${t("config.lineMore")} ` : "";
  }

  function choose(key: keyof typeof choice, value: string, index: number) {
    sfx.select(index);
    const next = { ...choice, [key]: value };
    setChoice(next);
    // Rewrite only the generated part; keep whatever the visitor typed after it
    const summary = buildSummary(next);
    const typed = message.startsWith(autoText.current) ? message.slice(autoText.current.length) : message;
    autoText.current = summary;
    setMessage(summary + typed);
    if (key === "type") setErrors((current) => ({ ...current, type: undefined }));
  }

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
      sfx.success();
      form.reset();
      setChoice({ type: "", need: "", timing: "" });
      setMessage("");
      autoText.current = "";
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
          <fieldset className="border-b border-line-2 pb-7">
            <legend className="h-card text-fg">{t("config.title")}</legend>
            <p className="mt-2 text-sm leading-relaxed text-fg-2">{t("config.lead")}</p>
            <ChoiceGroup
              index={1}
              name="type"
              legend={t("config.qType")}
              options={types}
              value={choice.type}
              onChange={(value, index) => choose("type", value, index)}
              error={errors.type}
            />
            <ChoiceGroup
              index={2}
              name="need"
              legend={t("config.qNeed")}
              options={needs}
              value={choice.need}
              onChange={(value, index) => choose("need", value, index)}
            />
            <ChoiceGroup
              index={3}
              name="timing"
              legend={t("config.qTiming")}
              options={timings}
              value={choice.timing}
              onChange={(value, index) => choose("timing", value, index)}
            />
          </fieldset>

          <div className="mt-7 grid gap-5 sm:grid-cols-2">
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
            <label htmlFor="message" className="label">
              {t("message")}
            </label>
            <textarea
              id="message"
              name="message"
              rows={6}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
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

function ChoiceGroup({
  index,
  name,
  legend,
  options,
  value,
  onChange,
  error,
}: {
  index: number;
  name: string;
  legend: string;
  options: string[];
  value: string;
  onChange: (value: string, index: number) => void;
  error?: string;
}) {
  return (
    <fieldset className="mt-6" aria-describedby={error ? `${name}-error` : undefined}>
      <legend className="label">
        <span className="text-acc">0{index}</span> / {legend}
      </legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option, optionIndex) => (
          <label key={option} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option, optionIndex)}
              className="peer sr-only"
            />
            <span className="inline-flex min-h-10 items-center rounded-[2px] border border-line-2 px-3 text-sm text-fg-2 transition-colors hover:border-acc hover:text-fg peer-checked:border-acc peer-checked:bg-acc peer-checked:text-acc-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-acc">
              {option}
            </span>
          </label>
        ))}
      </div>
      {error ? (
        <p id={`${name}-error`} className="mt-2 text-sm text-err">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
