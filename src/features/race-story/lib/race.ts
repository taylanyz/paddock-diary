/**
 * Pure helpers for the race story chart and the tyre strip.
 * Input shapes are subsets of OpenF1 rows; unit-tested in race.test.ts.
 */

export type LapRow = {
  driver_number: number;
  lap_number: number;
  date_start: string | null;
  lap_duration: number | null;
};

/** Gap to the leader (seconds) at the end of each lap, per driver. */
export type GapTable = {
  /** lap numbers 1..N */
  laps: number[];
  /** car number → gap per lap (null: no time for that lap, e.g. retired) */
  gaps: Map<number, (number | null)[]>;
};

/**
 * When each car crossed the line at the end of each lap: the next lap's start
 * time, or start + duration for the last lap. OpenF1 lap start times are
 * approximate, which is fine at the scale of a race.
 */
function crossings(rows: LapRow[]): Map<number, number> {
  const byLap = new Map(rows.map((r) => [r.lap_number, r]));
  const out = new Map<number, number>();
  for (const r of rows) {
    const next = byLap.get(r.lap_number + 1);
    if (next?.date_start) out.set(r.lap_number, Date.parse(next.date_start));
    else if (r.date_start && r.lap_duration) out.set(r.lap_number, Date.parse(r.date_start) + r.lap_duration * 1000);
  }
  return out;
}

export function gapsToLeader(rows: LapRow[]): GapTable {
  const byDriver = new Map<number, LapRow[]>();
  for (const r of rows) {
    const list = byDriver.get(r.driver_number) ?? [];
    list.push(r);
    byDriver.set(r.driver_number, list);
  }
  const cross = new Map<number, Map<number, number>>();
  let maxLap = 0;
  for (const [no, list] of byDriver) {
    const c = crossings(list);
    cross.set(no, c);
    for (const lap of c.keys()) maxLap = Math.max(maxLap, lap);
  }

  const laps = Array.from({ length: maxLap }, (_, i) => i + 1);
  // The leader at the end of lap n is whoever completed lap n first.
  const leaderAt = laps.map((lap) => {
    let best = Infinity;
    for (const c of cross.values()) {
      const t = c.get(lap);
      if (t !== undefined && t < best) best = t;
    }
    return best;
  });

  const gaps = new Map<number, (number | null)[]>();
  for (const [no, c] of cross) {
    gaps.set(
      no,
      laps.map((lap, i) => {
        const t = c.get(lap);
        return t === undefined || !Number.isFinite(leaderAt[i]) ? null : Math.round((t - leaderAt[i]) / 10) / 100;
      }),
    );
  }
  return { laps, gaps };
}

export type TrackStatusKind = "SC" | "VSC" | "RED";
export type TrackStatusPeriod = { kind: TrackStatusKind; fromLap: number; toLap: number };

/**
 * Safety car, VSC and red flag periods from race control messages.
 * Messages: "SAFETY CAR DEPLOYED" … "SAFETY CAR IN THIS LAP", "VSC DEPLOYED" …
 * "VSC ENDING", flag "RED" … "GREEN"/track clear. An open period runs to the
 * last lap.
 */
export function trackStatusPeriods(
  messages: { lap_number: number | null; category: string; flag: string | null; scope?: string | null; message: string }[],
  lastLap: number,
): TrackStatusPeriod[] {
  const out: TrackStatusPeriod[] = [];
  const open = new Map<TrackStatusKind, number>();
  const start = (k: TrackStatusKind, lap: number) => {
    if (!open.has(k)) open.set(k, lap);
  };
  const end = (k: TrackStatusKind, lap: number) => {
    const from = open.get(k);
    if (from === undefined) return;
    open.delete(k);
    out.push({ kind: k, fromLap: from, toLap: Math.max(from, lap) });
  };

  for (const m of messages) {
    const lap = m.lap_number ?? 0;
    const text = m.message.toUpperCase();
    if (m.category === "SafetyCar") {
      const vsc = text.includes("VSC") || text.includes("VIRTUAL");
      if (text.includes("DEPLOYED")) start(vsc ? "VSC" : "SC", lap);
      else if (text.includes("ENDING") || text.includes("IN THIS LAP")) end(vsc ? "VSC" : "SC", lap);
    } else if (m.category === "Flag" && m.scope !== "Sector") {
      if (m.flag === "RED") start("RED", lap);
      else if (m.flag === "GREEN" || m.flag === "CLEAR") end("RED", lap);
    }
  }
  for (const [k, from] of open) out.push({ kind: k, fromLap: from, toLap: lastLap });
  return out.sort((a, b) => a.fromLap - b.fromLap);
}

export type Compound = "SOFT" | "MEDIUM" | "HARD" | "INTERMEDIATE" | "WET" | "UNKNOWN";
export type Stint = { fromLap: number; toLap: number; compound: Compound; ageAtStart: number | null };

const COMPOUNDS: Compound[] = ["SOFT", "MEDIUM", "HARD", "INTERMEDIATE", "WET"];

/**
 * Stints of one car in running order, with missing lap bounds filled in. Tyres
 * swapped on the grid leave a stint that starts on the same lap as the next
 * one; it was never raced, so it is dropped.
 */
export function driverStints(
  rows: { stint_number: number; lap_start: number | null; lap_end: number | null; compound: string | null; tyre_age_at_start: number | null }[],
  lastLap: number,
): Stint[] {
  const sorted = [...rows]
    .sort((a, b) => a.stint_number - b.stint_number)
    .filter((r, i, all) => r.lap_start == null || all[i + 1]?.lap_start !== r.lap_start);
  return sorted.map((r, i) => {
    const prev = sorted[i - 1];
    const next = sorted[i + 1];
    const fromLap = r.lap_start ?? (prev?.lap_end != null ? prev.lap_end + 1 : 1);
    const toLap = r.lap_end ?? (next?.lap_start != null ? next.lap_start - 1 : lastLap);
    const c = (r.compound ?? "").toUpperCase() as Compound;
    return {
      fromLap,
      toLap: Math.max(fromLap, toLap),
      compound: COMPOUNDS.includes(c) ? c : "UNKNOWN",
      ageAtStart: r.tyre_age_at_start,
    };
  });
}
