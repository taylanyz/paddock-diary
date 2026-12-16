import { DriverAvatar } from "./driver-avatar";

export type PodiumEntry = {
  position: number;
  firstName: string;
  lastName: string;
  headshotUrl?: string | null;
  teamName: string;
  teamColor: string;
  detail?: string | null;
};

const HEIGHTS: Record<number, string> = { 1: "h-24", 2: "h-16", 3: "h-11" };
const ORDER = [2, 1, 3];

/** 2-1-3 podium blocks with team colour stripes (no logos, CLAUDE.md §0). */
export function Podium({ entries, size = "md" }: { entries: PodiumEntry[]; size?: "md" | "sm" }) {
  const byPos = new Map(entries.map((e) => [e.position, e]));
  return (
    <ol className="grid grid-cols-3 items-end gap-3" aria-label="Podyum">
      {ORDER.map((pos) => {
        const e = byPos.get(pos);
        if (!e) return <li key={pos} />;
        return (
          <li key={pos} className={`flex flex-col items-center text-center ${pos === 1 ? "order-2" : pos === 2 ? "order-1" : "order-3"}`}>
            <DriverAvatar
              firstName={e.firstName}
              lastName={e.lastName}
              headshotUrl={e.headshotUrl}
              teamColor={e.teamColor}
              size={size === "sm" ? (pos === 1 ? 44 : 36) : pos === 1 ? 64 : 52}
            />
            <p className="mt-2 w-full truncate font-display text-lg font-bold uppercase leading-tight" lang="en">
              {e.lastName}
            </p>
            <p className="w-full truncate text-xs text-muted">{e.teamName}</p>
            {e.detail && <p className="mt-0.5 font-mono text-[11px] tabular-nums text-muted">{e.detail}</p>}
            <div
              className={`mt-2 flex w-full items-start justify-center rounded-t-md pt-1.5 ${size === "sm" ? "h-8" : HEIGHTS[pos]}`}
              style={{ background: `linear-gradient(to bottom, color-mix(in srgb, ${e.teamColor} 45%, transparent), color-mix(in srgb, ${e.teamColor} 8%, transparent))` }}
            >
              <span className="font-display text-2xl font-extrabold leading-none">{pos}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
