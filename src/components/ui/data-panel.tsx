import type { ReactNode } from "react";

type DataPanelProps = {
  /** id for the heading, used by aria-labelledby */
  id: string;
  eyebrow: string;
  title: string;
  /** small note or controls on the right of the heading */
  aside?: ReactNode;
  children: ReactNode;
};

/**
 * Card for a chart block (telemetry, race story, tyre strip), after the track
 * page design: red monospace eyebrow, condensed uppercase title, 12 px radius.
 */
export function DataPanel({ id, eyebrow, title, aside, children }: DataPanelProps) {
  return (
    <section aria-labelledby={id} className="rounded-xl border border-subtle bg-surface px-6 pb-5 pt-5">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <p className="font-mono text-[13px] uppercase tracking-[0.1em] text-[var(--event-red-flag)]">{eyebrow}</p>
          <h3 id={id} className="font-display text-4xl font-extrabold uppercase leading-[0.95]">
            {title}
          </h3>
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}
