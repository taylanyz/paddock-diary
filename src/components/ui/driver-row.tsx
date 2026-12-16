import type { ReactNode } from "react";
import { DriverAvatar } from "./driver-avatar";

type DriverRowProps = {
  /** Position, year or any short leading label. */
  lead: ReactNode;
  driver: { firstName: string; lastName: string; code?: string | null; headshotUrl?: string | null };
  team: { name: string };
  teamColor: string;
  /** Right-aligned value: lap time, gap, points… */
  value?: ReactNode;
  selected?: boolean;
};

/**
 * Driver line — CLAUDE.md §8.5: lead label, round photo placeholder,
 * team-colour stripe, name, team, value, selected state.
 */
export function DriverRow({ lead, driver, team, teamColor, value, selected = false }: DriverRowProps) {
  return (
    <div
      className={`flex min-h-11 items-center gap-3 rounded-md border px-3 py-2 ${
        selected ? "border-amber/60 bg-amber/5" : "border-transparent"
      }`}
    >
      <span className="w-8 shrink-0 font-mono text-sm text-muted">{lead}</span>
      <span aria-hidden className="h-7 w-1 shrink-0 rounded-full" style={{ background: teamColor }} />
      <DriverAvatar {...driver} teamColor={teamColor} size={28} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">
          {driver.firstName} <span lang="en" className="uppercase">{driver.lastName}</span>
        </span>
        <span className="block truncate text-xs text-muted">{team.name}</span>
      </span>
      {value != null && <span className="shrink-0 font-mono text-sm">{value}</span>}
    </div>
  );
}
