import type { ReactNode } from "react";
import { DriverAvatar } from "@/components/ui";
import type { HistoryRow } from "../lib/history";

/** Lookups passed from the server: headshots and team colours known in our DB. */
export type Lookup = { headshots: Record<string, string>; teamColors: Record<string, string> };

export const colorOf = (lookup: Lookup, teamId: string) => lookup.teamColors[teamId] ?? "var(--text-muted)";

/** Page section with an anchor for the sticky section menu (§4.3). */
export function CircuitSection({
  id,
  eyebrow,
  title,
  aside,
  children,
  tone = "data",
}: {
  id: string;
  eyebrow: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
  tone?: "data" | "paper";
}) {
  return (
    <section id={id} aria-labelledby={`${id}-baslik`} className="scroll-mt-32">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className={`font-mono text-[11px] uppercase tracking-[0.2em] ${tone === "paper" ? "text-amber" : "text-teal"}`}>
            {eyebrow}
          </p>
          <h2 id={`${id}-baslik`} className="mt-1 font-display text-4xl font-extrabold uppercase leading-none">
            {title}
          </h2>
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** Spans only, so it can sit inside a <button>. */
export function PersonLine({
  row,
  lookup,
  value,
  avatar = 28,
}: {
  row: Pick<HistoryRow, "driver" | "team">;
  lookup: Lookup;
  value?: ReactNode;
  avatar?: number;
}) {
  const color = colorOf(lookup, row.team.id);
  return (
    <span className="flex min-w-0 flex-1 items-center gap-3">
      <span aria-hidden className="h-7 w-1 shrink-0 rounded-full" style={{ background: color }} />
      <DriverAvatar
        firstName={row.driver.firstName}
        lastName={row.driver.lastName}
        headshotUrl={lookup.headshots[row.driver.id]}
        teamColor={color}
        size={avatar}
      />
      <span className="min-w-0 flex-1 text-left">
        <span className="block truncate font-medium" lang="en">
          {row.driver.firstName} <span className="uppercase">{row.driver.lastName}</span>
        </span>
        <span className="block truncate text-xs text-muted" lang="en">
          {row.team.name}
        </span>
      </span>
      {value != null && <span className="shrink-0 font-mono text-sm tabular-nums">{value}</span>}
    </span>
  );
}

/** Highlight card: label, one big number, short line (§8.5 stat card). */
export function StatCard({
  label,
  value,
  unit,
  detail,
  accent = "amber",
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  detail: ReactNode;
  accent?: "amber" | "teal" | "red";
}) {
  const color = { amber: "text-amber", teal: "text-teal", red: "text-red" }[accent];
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-subtle bg-surface p-5">
      <p className="font-mono text-[11px] uppercase tracking-widest text-muted">{label}</p>
      <p className="flex items-baseline gap-1.5">
        <span className={`font-display text-5xl font-extrabold leading-none tabular-nums ${color}`}>{value}</span>
        {unit && <span className="font-mono text-sm text-muted">{unit}</span>}
      </p>
      <p className="text-sm text-muted">{detail}</p>
    </div>
  );
}
