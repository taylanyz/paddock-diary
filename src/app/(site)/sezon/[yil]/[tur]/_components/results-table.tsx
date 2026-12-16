import type { SessionType } from "@/generated/prisma/enums";
import { DriverAvatar } from "@/components/ui";
import { formatLapMs, sessionKind, teamColor } from "@/server/queries/format";
import type { RaceWeekResult } from "@/server/queries/meeting";

const th = "px-3 py-2 text-left font-mono text-[10px] font-medium uppercase tracking-widest text-muted";
const td = "px-3 py-2 font-mono text-sm tabular-nums";

function DriverCell({ r }: { r: RaceWeekResult }) {
  const color = teamColor(r.team.colorHex);
  return (
    <th scope="row" className="px-3 py-2 text-left font-normal">
      <span className="flex items-center gap-3">
        <span aria-hidden className="h-7 w-1 shrink-0 rounded-full" style={{ background: color }} />
        <DriverAvatar {...r.driver} teamColor={color} size={28} />
        <span className="min-w-0">
          <span className="block truncate font-medium">
            {r.driver.firstName} <span lang="en" className="uppercase">{r.driver.lastName}</span>
          </span>
          <span className="block truncate text-xs text-muted">{r.team.name}</span>
        </span>
      </span>
    </th>
  );
}

function Pos({ r }: { r: RaceWeekResult }) {
  return (
    <td className={`${td} w-12 text-muted`}>
      {r.position != null ? String(r.position).padStart(2, "0") : <abbr title="Sınıflandırılmadı">DNF</abbr>}
    </td>
  );
}

/** Results table for one session; columns depend on the session kind. */
export function ResultsTable({ type, results, caption }: { type: SessionType; results: RaceWeekResult[]; caption: string }) {
  if (results.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-subtle p-8 text-center text-muted">
        Bu seansın sonuçları henüz yok.
      </div>
    );
  }

  const kind = sessionKind(type);
  const leaderLap = results[0]?.bestLapMs ?? null;
  const fastestLap = Math.min(...results.map((r) => r.bestLapMs ?? Infinity));
  // Lapped cars: Jolpica's timeText is unreliable for them, so show "+N Tur" from the lap count.
  const winnerLaps = results.find((r) => r.position === 1)?.laps ?? null;
  const raceGap = (r: RaceWeekResult) => {
    if (r.position == null) return r.status ?? "—";
    if (winnerLaps != null && r.laps != null && r.laps < winnerLaps) return `+${winnerLaps - r.laps} Tur`;
    return r.timeText ?? r.status ?? "—";
  };
  const qPrefix = type === "SPRINT_QUALIFYING" ? "SQ" : "Q";

  return (
    <div className="overflow-x-auto rounded-lg border border-subtle bg-surface">
      <table className="w-full min-w-[560px] border-collapse">
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-subtle">
          <tr>
            <th scope="col" className={th}>Poz</th>
            <th scope="col" className={th}>Pilot</th>
            {kind === "practice" && (
              <>
                <th scope="col" className={`${th} text-right`}>En iyi tur</th>
                <th scope="col" className={`${th} text-right`}>Fark</th>
                <th scope="col" className={`${th} text-right`}>Tur</th>
              </>
            )}
            {kind === "qualifying" && (
              <>
                <th scope="col" className={`${th} text-right`}>{qPrefix}1</th>
                <th scope="col" className={`${th} text-right`}>{qPrefix}2</th>
                <th scope="col" className={`${th} text-right`}>{qPrefix}3</th>
              </>
            )}
            {kind === "race" && (
              <>
                <th scope="col" className={`${th} text-right`}>Grid</th>
                <th scope="col" className={`${th} text-right`}>Tur</th>
                <th scope="col" className={`${th} text-right`}>Süre / Fark</th>
                <th scope="col" className={`${th} text-right`}>En iyi tur</th>
                <th scope="col" className={`${th} text-right`}>Puan</th>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {results.map((r) => (
            <tr key={r.id} className="border-b border-subtle/60 last:border-0 hover:bg-raised/60">
              <Pos r={r} />
              <DriverCell r={r} />
              {kind === "practice" && (
                <>
                  <td className={`${td} text-right`}>{formatLapMs(r.bestLapMs)}</td>
                  <td className={`${td} text-right text-muted`}>
                    {r.bestLapMs != null && leaderLap != null && r.bestLapMs !== leaderLap
                      ? `+${((r.bestLapMs - leaderLap) / 1000).toFixed(3)}`
                      : "—"}
                  </td>
                  <td className={`${td} text-right text-muted`}>{r.laps ?? "—"}</td>
                </>
              )}
              {kind === "qualifying" && (
                <>
                  <td className={`${td} text-right text-muted`}>{formatLapMs(r.q1Ms)}</td>
                  <td className={`${td} text-right text-muted`}>{formatLapMs(r.q2Ms)}</td>
                  <td className={`${td} text-right ${r.position === 1 ? "text-amber" : ""}`}>{formatLapMs(r.q3Ms)}</td>
                </>
              )}
              {kind === "race" && (
                <>
                  <td className={`${td} text-right text-muted`}>{r.grid ?? "—"}</td>
                  <td className={`${td} text-right text-muted`}>{r.laps ?? "—"}</td>
                  <td className={`${td} text-right`}>{raceGap(r)}</td>
                  <td className={`${td} text-right ${r.bestLapMs === fastestLap ? "text-teal" : "text-muted"}`}>
                    {formatLapMs(r.bestLapMs)}
                    {r.bestLapMs === fastestLap && <span className="sr-only"> (en hızlı tur)</span>}
                  </td>
                  <td className={`${td} text-right ${r.points ? "text-amber" : "text-muted"}`}>{r.points ?? 0}</td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
