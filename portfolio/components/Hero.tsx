"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { VenomButton } from "@/components/VenomButton";
import { sfx } from "@/lib/sound";
import { useSoundOn } from "@/lib/useSound";
import { projects } from "@/lib/projects";

// Decorative canvas, loaded after first paint so it never delays LCP (the h1).
const Waveform = dynamic(() => import("@/components/Waveform").then((mod) => mod.Waveform), {
  ssr: false,
});

const CYCLE_MS = 5200;

export function Hero() {
  const t = useTranslations("hero");
  const tw = useTranslations("work");
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const soundOn = useSoundOn();

  // Auto-advance the catalogue, unless paused, hovered or reduced motion.
  useEffect(() => {
    if (paused || hovering) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % projects.length);
    }, CYCLE_MS);
    return () => window.clearInterval(timer);
  }, [paused, hovering]);

  const project = projects[index];
  const total = String(projects.length).padStart(2, "0");
  const position = String(index + 1).padStart(2, "0");

  return (
    <section className="relative isolate overflow-hidden border-b border-line">
      <div className="absolute inset-0 -z-10" aria-hidden>
        <Waveform className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,var(--acc-dim),transparent_60%)]" />
      </div>

      <div className="label wrap flex flex-wrap items-center justify-center gap-x-3 gap-y-1 pt-5 text-center">
        <span>NP—DEV / Portfolio 2026</span>
        <span className="hidden sm:inline" aria-hidden>
          ·
        </span>
        <span className="hidden sm:inline">Web design · Development · Sound</span>
      </div>

      <div className="wrap flex flex-col items-center gap-28 pb-16 pt-8 text-center lg:pb-20 lg:pt-12">
        <div className="flex flex-col items-center">
          <h1 className="h-display mx-auto max-w-5xl text-fg">{t("title")}</h1>
          <p className="mt-6 font-mono text-sm uppercase tracking-[0.16em] text-acc-2">{t("mantra")}</p>
          <p className="lead mx-auto mt-6 max-w-xl">{t("subtitle")}</p>
          <div className="mt-10 flex flex-col items-center justify-center gap-x-6 gap-y-4 sm:flex-row sm:flex-wrap">
            <VenomButton href="#work" label={t("cta").toLowerCase()}>
              {t("cta")}
            </VenomButton>
            <a href="#contact" className="btn btn-ghost">
              {t("secondary")}
            </a>
          </div>
        </div>

        {/* Catalogue panel: one project at a time, like a product sheet */}
        <figure
          data-wave-anchor
          className="crop relative w-full max-w-3xl bg-surface/80 p-4 text-left backdrop-blur-sm"
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          onFocus={() => setHovering(true)}
          onBlur={() => setHovering(false)}
          aria-roledescription="carousel"
          aria-label={t("reel")}
        >
          <div className="label flex items-center justify-between">
            <span>
              SEQ <span className="text-fg">{position}</span>/{total}
            </span>
            <button
              type="button"
              onClick={() => {
                sfx.tick();
                setPaused((value) => !value);
              }}
              aria-pressed={paused}
              className="inline-flex min-h-8 items-center gap-2 border border-line-2 px-2 text-fg-2 transition-colors hover:border-acc hover:text-acc"
            >
              <span aria-hidden>{paused ? "▶" : "❚❚"}</span>
              {paused ? t("play") : t("pause")}
            </button>
          </div>

          <div className="relative mt-3 aspect-[16/10] overflow-hidden border border-line bg-bg-2">
            {projects.map((item, itemIndex) => (
              <Image
                key={item.id}
                src={item.image}
                alt=""
                fill
                priority={itemIndex === 0}
                loading={itemIndex === 0 ? "eager" : "lazy"}
                sizes="(min-width: 800px) 736px, 92vw"
                className={`object-cover object-top transition-opacity duration-700 ${
                  itemIndex === index ? "opacity-100" : "opacity-0"
                }`}
              />
            ))}
          </div>

          <figcaption aria-live={paused ? "polite" : "off"} className="mt-4">
            <div className="flex items-baseline justify-between gap-3">
              <p className="h-card text-fg">{project.title}</p>
              <p className="label shrink-0">
                {project.type === "concept" ? tw("badgeConcept") : tw(`categories.${project.category}`)}
              </p>
            </div>
            <p className="mt-2 font-mono text-xs text-fg-3">{project.tech.join(" · ")}</p>
          </figcaption>

          <div className="mt-4 flex gap-1" aria-hidden>
            {projects.map((item, itemIndex) => (
              <span
                key={item.id}
                className={`h-[3px] flex-1 transition-colors duration-500 ${
                  itemIndex === index ? "bg-acc" : "bg-line-2"
                }`}
              />
            ))}
          </div>
        </figure>
      </div>

      <p
        className={`label wrap pointer-events-none absolute inset-x-0 bottom-5 hidden items-center justify-center gap-2 transition-opacity duration-500 md:flex ${
          soundOn ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden={!soundOn}
      >
        <span className="live-dot inline-block h-1.5 w-1.5 bg-acc" aria-hidden />
        {t("soundHint")}
      </p>

      <div className="ruler" aria-hidden />
    </section>
  );
}
