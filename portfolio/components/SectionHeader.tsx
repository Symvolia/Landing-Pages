import type { ReactNode } from "react";

/**
 * Section opener: "01 / PROFILO" index in mono, a hairline that runs to the
 * edge of the grid, then the title and an optional lead.
 */
export function SectionHeader({
  index,
  kicker,
  title,
  lead,
  id,
}: {
  index: number;
  kicker: string;
  title: ReactNode;
  lead?: ReactNode;
  id?: string;
}) {
  const number = String(index).padStart(2, "0");

  return (
    <header>
      <div className="flex items-center gap-4">
        <p className="label whitespace-nowrap">
          <span className="text-acc">{number}</span>
          <span aria-hidden> / </span>
          {kicker}
        </p>
        <span className="h-px flex-1 bg-line-2" aria-hidden />
      </div>
      <h2 id={id} className="h-section mt-6 max-w-4xl text-fg">
        {title}
      </h2>
      {lead ? <p className="lead mt-5 max-w-2xl">{lead}</p> : null}
    </header>
  );
}
