"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { hasCaseStudy, projectGroups, projects, type ProjectGroup, type ProjectId, type ProjectType } from "@/lib/projects";
import { Reveal } from "@/components/Reveal";
import { SectionHeader } from "@/components/SectionHeader";
import { sfx } from "@/lib/sound";

const typeKey: Record<ProjectType, "badgeConcept" | "typeClient" | "typePersonal" | "typeProduct"> = {
  concept: "badgeConcept",
  client: "typeClient",
  personal: "typePersonal",
  product: "typeProduct",
};

/** Button label for a project's main link: demo for concepts, product page for plug-ins, site otherwise. */
function viewKey(project: { type: ProjectType; group: string }): "viewDemo" | "viewPlugin" | "view" {
  if (project.group === "software") return "viewPlugin";
  if (project.type === "concept") return "viewDemo";
  return "view";
}

const filters = ["all", ...projectGroups] as const;

type ProjectCopy = {
  description: string;
  highlights: string[];
  case: string;
  what?: string;
  why?: string;
  role?: string;
  stack?: string;
  techChoices?: string[];
  challenges?: string[];
  wouldRedo?: string[];
};

type WorkT = ReturnType<typeof useTranslations<"work">>;

function CaseBody({
  project,
  t,
  onClose,
}: {
  project: (typeof projects)[number];
  t: WorkT;
  onClose: () => void;
}) {
  const copy = t.raw(`projects.${project.id}`) as ProjectCopy;
  const structured = Boolean(copy.what || copy.why || copy.role || copy.stack || copy.wouldRedo?.length);
  const viewLabel = t(viewKey(project));

  return (
    <div className="crop crop-acc max-h-[min(90vh,860px)] overflow-y-auto border border-line-2 bg-surface p-6 text-fg shadow-2xl max-sm:max-h-[88dvh] max-sm:border-b-0 sm:p-9">
      <div className="flex flex-wrap items-center gap-3">
        <p className="label">{t(`categories.${project.category}`)}</p>
        {project.type === "concept" ? <span className="chip border-acc text-acc">{t("badgeConcept")}</span> : null}
      </div>
      <h3 id="case-title" className="h-section mt-4 text-fg">
        {project.title}
      </h3>

      {project.type === "concept" ? (
        <p className="label mt-6 text-acc">{t("conceptGoal")}</p>
      ) : null}

      {structured ? (
        <div className="mt-5 space-y-6 border-t border-line pt-6">
          {copy.what ? (
            <div>
              <p className="label text-acc">{t("caseWhat")}</p>
              <p className="mt-2 leading-relaxed text-fg-2">{copy.what}</p>
            </div>
          ) : null}
          {copy.why ? (
            <div>
              <p className="label text-acc">{t("caseWhy")}</p>
              <p className="mt-2 leading-relaxed text-fg-2">{copy.why}</p>
            </div>
          ) : null}
          {copy.role ? (
            <div>
              <p className="label text-acc">{t("caseRole")}</p>
              <p className="mt-2 leading-relaxed text-fg-2">{copy.role}</p>
            </div>
          ) : null}
          {copy.stack ? (
            <div>
              <p className="label text-acc">{t("caseStack")}</p>
              <p className="mt-2 leading-relaxed text-fg-2">{copy.stack}</p>
            </div>
          ) : null}
          {copy.techChoices?.length ? (
            <div>
              <p className="label text-acc">{t("caseTech")}</p>
              <ul className="mt-2 list-disc space-y-2 pl-5 leading-relaxed text-fg-2 marker:text-acc">
                {copy.techChoices.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {copy.challenges?.length ? (
            <div>
              <p className="label text-acc">{t("caseChallenges")}</p>
              <ul className="mt-2 list-disc space-y-2 pl-5 leading-relaxed text-fg-2 marker:text-acc">
                {copy.challenges.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {copy.wouldRedo?.length ? (
            <div>
              <p className="label text-acc">{t("caseWouldRedo")}</p>
              <ul className="mt-2 list-disc space-y-2 pl-5 leading-relaxed text-fg-2 marker:text-acc">
                {copy.wouldRedo.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : (
        <p className={`leading-relaxed text-fg-2 ${project.type === "concept" ? "mt-3" : "mt-4"}`}>{copy.case}</p>
      )}

      <p className="label mt-7 text-acc">{t("highlights")}</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {copy.highlights.map((item) => (
          <li key={item} className="chip">
            {item}
          </li>
        ))}
      </ul>
      <div className="mt-9 flex flex-wrap gap-3 border-t border-line pt-6">
        <a href={project.href} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-arrow">
          {viewLabel}
        </a>
        <button type="button" onClick={onClose} className="btn btn-ghost">
          {t("close")}
        </button>
      </div>
    </div>
  );
}

export function Work() {
  const t = useTranslations("work");
  const [filter, setFilter] = useState<(typeof filters)[number]>("all");
  const [openId, setOpenId] = useState<ProjectId | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const shownGroups = projectGroups.filter((group) => filter === "all" || filter === group);
  const openProject = projects.find((project) => project.id === openId);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (openId && !dialog.open) dialog.showModal();
    if (!openId && dialog.open) dialog.close();
  }, [openId]);

  return (
    <section id="work" className="grid-lines scroll-mt-24 border-t border-line bg-bg-2/55 py-24 md:py-32">
      <div className="wrap">
        <Reveal>
          <SectionHeader index={3} kicker={t("kicker")} title={t("title")} lead={t("lead")} />
        </Reveal>

        <div
          className="fade-x mt-10 inline-flex max-w-full overflow-x-auto border border-line-2 [scrollbar-width:none]"
          role="toolbar"
          aria-label={t("kicker")}
        >
          {filters.map((key, filterIndex) => {
            const selected = filter === key;
            const label = key === "all" ? t("all") : t(`groups.${key as ProjectGroup}.title`);
            const count = key === "all" ? projects.length : projects.filter((project) => project.group === key).length;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  sfx.select(filterIndex);
                  setFilter(key);
                }}
                className={`min-h-11 shrink-0 border-r border-line-2 px-4 font-mono text-[0.72rem] uppercase tracking-[0.12em] transition-colors last:border-r-0 ${
                  selected ? "bg-acc text-acc-ink" : "text-fg-2 hover:bg-acc-dim hover:text-fg"
                }`}
              >
                {label} <span className={selected ? "opacity-70" : "text-fg-3"}>{String(count).padStart(2, "0")}</span>
              </button>
            );
          })}
        </div>

        {shownGroups.map((group, groupIndex) => (
          <ProjectGroupBlock
            key={group}
            group={group}
            first={groupIndex === 0}
            t={t}
            onOpen={(id) => {
              sfx.open();
              setOpenId(id);
            }}
          />
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="case"
        onClose={() => {
          sfx.close();
          setOpenId(null);
        }}
        aria-labelledby="case-title"
      >
        {openProject ? (
          <CaseBody
            project={openProject}
            t={t}
            onClose={() => dialogRef.current?.close()}
          />
        ) : null}
      </dialog>
    </section>
  );
}

type Project = (typeof projects)[number];

/**
 * One group of the portfolio. Phones: a swipeable row with a position counter.
 * Desktop: a two-column grid; a group with a single project gets a wide layout.
 */
function ProjectGroupBlock({
  group,
  first,
  t,
  onOpen,
}: {
  group: ProjectGroup;
  first: boolean;
  t: WorkT;
  onOpen: (id: ProjectId) => void;
}) {
  const items = projects.filter((project) => project.group === group);
  const single = items.length === 1;
  const [current, setCurrent] = useState(0);
  const rowRef = useRef<HTMLDivElement>(null);

  function onScroll() {
    const row = rowRef.current;
    if (!row || !row.firstElementChild) return;
    const step = (row.firstElementChild as HTMLElement).offsetWidth + 16;
    setCurrent(Math.min(items.length - 1, Math.round(row.scrollLeft / step)));
  }

  return (
    <section aria-labelledby={`group-${group}`} className={first ? "mt-12" : "mt-20"}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-line-2 pt-5">
        <h3 id={`group-${group}`} className="h-card text-fg">
          <span className="label mr-3 align-middle text-acc">{String.fromCharCode(65 + projectGroups.indexOf(group))}</span>
          {t(`groups.${group}.title`)}
        </h3>
        <p className="label" aria-hidden>
          {/* phones show the swipe position; larger screens the total */}
          <span className="md:hidden">
            {!single ? (
              <>
                <span className="text-fg">{String(current + 1).padStart(2, "0")}</span> /{" "}
              </>
            ) : null}
            {String(items.length).padStart(2, "0")}
            {!single ? " →" : ""}
          </span>
          <span className="hidden md:inline">{String(items.length).padStart(2, "0")}</span>
        </p>
      </div>
      <p className="mt-3 max-w-2xl leading-relaxed text-fg-2">{t(`groups.${group}.lead`)}</p>
      <div
        ref={rowRef}
        onScroll={single ? undefined : onScroll}
        className={`mt-8 gap-6 md:grid ${single ? "" : "snap-row md:grid-cols-2"}`}
      >
        {/* no reveal-on-scroll here: in a swipe row the next card must already be visible as it peeks in */}
        {items.map((project) => (
          <div key={project.id} className="h-full">
            <ProjectCard project={project} wide={single} t={t} onOpen={onOpen} />
          </div>
        ))}
      </div>
    </section>
  );
}

function ProjectCard({
  project,
  wide,
  t,
  onOpen,
}: {
  project: Project;
  wide: boolean;
  t: WorkT;
  onOpen: (id: ProjectId) => void;
}) {
  const isConcept = project.type === "concept";
  const viewLabel = t(viewKey(project));
  const typeLabel = t(typeKey[project.type]);
  const number = String(projects.findIndex((item) => item.id === project.id) + 1).padStart(2, "0");
  const tiltRef = useRef<HTMLDivElement>(null);

  // 3D tilt + glare that follows the mouse (fine pointer only; CSS disables it with reduced motion)
  function onMove(event: React.PointerEvent<HTMLDivElement>) {
    const node = tiltRef.current;
    if (!node || event.pointerType !== "mouse") return;
    const rect = node.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    node.classList.add("is-tilting");
    node.style.setProperty("--ry", `${(x - 0.5) * 7}deg`);
    node.style.setProperty("--rx", `${(0.5 - y) * 6}deg`);
    node.style.setProperty("--gx", `${x * 100}%`);
    node.style.setProperty("--gy", `${y * 100}%`);
    node.style.setProperty("--glare", "1");
  }

  function onLeave() {
    const node = tiltRef.current;
    if (!node) return;
    node.classList.remove("is-tilting");
    node.style.setProperty("--ry", "0deg");
    node.style.setProperty("--rx", "0deg");
    node.style.setProperty("--glare", "0");
  }

  return (
    <article
      className={`group crop h-full border border-line bg-surface p-4 transition-colors duration-300 hover:border-line-2 sm:p-5 ${
        wide ? "flex flex-col md:grid md:grid-cols-[1.35fr_1fr] md:gap-8" : "flex flex-col"
      }`}
    >
      <div onPointerMove={onMove} onPointerLeave={onLeave} className="[perspective:1100px]">
        <div
          ref={tiltRef}
          className={`tilt relative overflow-hidden border border-line bg-bg ${
            wide ? "aspect-[16/10] md:aspect-[4/3]" : "aspect-[16/10] sm:aspect-[4/3]"
          }`}
        >
          <Image
            src={project.image}
            alt={`${t("preview")} ${project.title}`}
            fill
            sizes={wide ? "(min-width: 768px) 700px, 86vw" : "(min-width: 768px) 580px, 86vw"}
            className="object-cover object-top"
          />
          {isConcept ? (
            <span className="chip absolute left-3 top-3 border-acc bg-bg/90 text-acc backdrop-blur-sm">
              {t("badgeConcept")}
            </span>
          ) : null}
        </div>
      </div>

      <div className={`flex flex-1 flex-col ${wide ? "md:justify-center" : ""}`}>
        <div className={`flex items-baseline justify-between gap-4 ${wide ? "mt-5 md:mt-0" : "mt-5"}`}>
          <h4 className={wide ? "h-section text-fg md:text-[clamp(2rem,1.4rem+1.6vw,3rem)]" : "h-card text-fg"}>{project.title}</h4>
          <span className="label shrink-0">P.{number}</span>
        </div>
        <p className="mt-2 leading-relaxed text-fg-2">{t(`projects.${project.id}.description`)}</p>

        {/* Datasheet: always in the DOM; wipes in on hover/focus with a fine pointer */}
        <dl className="mt-5 border-b border-line font-mono text-xs">
          <div className="datasheet-row">
            <dt className="uppercase tracking-[0.14em] text-fg-3">{t("specType")}</dt>
            <dd className={isConcept ? "text-acc" : "text-fg"}>{typeLabel}</dd>
          </div>
          <div className="datasheet-row">
            <dt className="uppercase tracking-[0.14em] text-fg-3">{t("specSector")}</dt>
            <dd className="text-fg">{t(`categories.${project.category}`)}</dd>
          </div>
          <div className="datasheet-row">
            <dt className="uppercase tracking-[0.14em] text-fg-3">{t("specStack")}</dt>
            <dd className="text-fg">{project.tech.join(" · ")}</dd>
          </div>
        </dl>

        <div className="mt-auto flex flex-wrap gap-3 pt-6">
          <a href={project.href} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-arrow">
            {viewLabel}
          </a>
          {hasCaseStudy(project.id) ? (
            <button type="button" onClick={() => onOpen(project.id)} className="btn btn-ghost">
              {t("case")}
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
