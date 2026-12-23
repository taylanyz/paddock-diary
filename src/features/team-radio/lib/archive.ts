/** Where in a race a clip was sent, from the driver's own laps. Pure. */

export type LapRow = { lap_number: number; date_start: string | null; lap_duration: number | null };
export type LapPhase = { phase: "before" | "after"; lap: null } | { phase: "race"; lap: number };

/**
 * The driver's lap at `at` (epoch ms). OpenF1 often leaves the first lap's start
 * empty, so it is worked out from lap 2. Null when there is no usable lap time.
 */
export function driverLapAt(laps: LapRow[], at: number): LapPhase | null {
  const sorted = [...laps].sort((a, b) => a.lap_number - b.lap_number);
  const starts: { lap: number; start: number; duration: number | null }[] = [];
  sorted.forEach((l, i) => {
    let start = l.date_start ? Date.parse(l.date_start) : NaN;
    const next = sorted[i + 1]?.date_start;
    if (!Number.isFinite(start) && l.lap_duration != null && next) start = Date.parse(next) - l.lap_duration * 1000;
    if (Number.isFinite(start)) starts.push({ lap: l.lap_number, start, duration: l.lap_duration });
  });
  if (starts.length === 0) return null;
  // Lap 1 is unknown: anything before lap 2 cannot be told apart from the grid.
  if (at < starts[0].start) return starts[0].lap === 1 ? { phase: "before", lap: null } : null;
  const last = starts[starts.length - 1];
  if (last.duration != null && at > last.start + last.duration * 1000) return { phase: "after", lap: null };
  let lap = starts[0].lap;
  for (const s of starts) {
    if (s.start > at) break;
    lap = s.lap;
  }
  return { phase: "race", lap };
}

/**
 * Whether a season's cached radio list may miss clips: it was fetched before
 * (or shortly after) the latest session that has already started.
 */
export function radioListIsStale(fetchedAt: Date, latestSessionStart: Date | null): boolean {
  const SETTLED = 6 * 3_600_000; // clips are complete some hours after the start
  return latestSessionStart != null && fetchedAt.getTime() < latestSessionStart.getTime() + SETTLED;
}
