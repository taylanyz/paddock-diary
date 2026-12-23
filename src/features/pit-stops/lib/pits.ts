/**
 * Season summary of tyre stops and strategies. Pure; tested in pits.test.ts.
 */
import type { Compound, Stint } from "@/features/race-story/lib/race";

export type PitRow = { lap_number: number; pit_duration: number | null; stop_duration?: number | null };

export type TyreStop = {
  lap: number;
  /** seconds the car stood still; null when the source has no time */
  stopSec: number | null;
};

/** Longer in the pit lane than this = red flag wait or a long repair, not a stop. */
const MAX_LANE_SEC = 120;

/** A stop-and-go penalty or a garage visit takes at least this long. */
const PENALTY_SEC = 10;

/**
 * Pit visits where the tyres were changed: a new stint starts on the lap after
 * the visit, or on the same lap (OpenF1 numbers it either way). OpenF1 misses a
 * few stints, so a visit with a normal standing time counts as well.
 * Drive-through penalties, retirements into the garage and red flag waits are
 * left out.
 */
export function tyreStops(pits: PitRow[], stints: Stint[]): TyreStop[] {
  const starts = new Set(stints.slice(1).map((s) => s.fromLap));
  return pits
    .filter(
      (p) =>
        (p.pit_duration ?? 0) <= MAX_LANE_SEC &&
        (starts.has(p.lap_number + 1) ||
          starts.has(p.lap_number) ||
          (p.stop_duration != null && p.stop_duration < PENALTY_SEC)),
    )
    .sort((a, b) => a.lap_number - b.lap_number)
    .map((p) => ({ lap: p.lap_number, stopSec: p.stop_duration ?? null }));
}

/** One driver's race. */
export type RacePits = {
  round: number;
  driverId: string;
  teamId: string;
  /** laps of the whole race (the winner's distance) */
  raceLaps: number;
  stints: Stint[];
  stops: TyreStop[];
};

function median(xs: number[]): number | null {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

export type StopSummary = {
  /** tyre stops, timed or not */
  stops: number;
  timed: number;
  /** median standing time: penalties and slow stops do not distort it */
  typicalSec: number | null;
  fastest: { sec: number; round: number; driverId: string } | null;
};

export function summarizeStops(races: RacePits[]): StopSummary {
  const timed = races.flatMap((r) =>
    r.stops.flatMap((s) => (s.stopSec == null ? [] : [{ sec: s.stopSec, round: r.round, driverId: r.driverId }])),
  );
  return {
    stops: races.reduce((n, r) => n + r.stops.length, 0),
    timed: timed.length,
    typicalSec: median(timed.map((t) => t.sec)),
    fastest: timed.reduce<StopSummary["fastest"]>((best, t) => (!best || t.sec < best.sec ? t : best), null),
  };
}

export type TeamStops = StopSummary & { teamId: string; rank: number };

/** Teams by typical stop, quickest first; equal times share a rank. */
export function rankTeams(races: RacePits[]): TeamStops[] {
  const rows = [...new Set(races.map((r) => r.teamId))]
    .map((teamId) => ({ teamId, ...summarizeStops(races.filter((r) => r.teamId === teamId)) }))
    .filter((r) => r.typicalSec != null)
    .sort((a, b) => a.typicalSec! - b.typicalSec! || a.fastest!.sec - b.fastest!.sec);
  return rows.map((r) => ({ ...r, rank: 1 + rows.filter((o) => o.typicalSec! < r.typicalSec!).length }));
}

export type Strategy = { compounds: Compound[]; rounds: number[] };

/** Compound sequences by how often they were used; ties: the more recent first. */
export function strategies(races: RacePits[]): Strategy[] {
  const byKey = new Map<string, Strategy>();
  for (const r of races) {
    if (r.stints.length === 0) continue;
    const compounds = r.stints.map((s) => s.compound);
    const key = compounds.join("-");
    const row = byKey.get(key) ?? { compounds, rounds: [] };
    row.rounds.push(r.round);
    byKey.set(key, row);
  }
  return [...byKey.values()].sort(
    (a, b) => b.rounds.length - a.rounds.length || Math.max(...b.rounds) - Math.max(...a.rounds),
  );
}

/** Race laps driven on each compound, most used first. */
export function compoundLaps(races: RacePits[]): { compound: Compound; laps: number }[] {
  const laps = new Map<Compound, number>();
  for (const s of races.flatMap((r) => r.stints)) {
    laps.set(s.compound, (laps.get(s.compound) ?? 0) + s.toLap - s.fromLap + 1);
  }
  return [...laps].map(([compound, n]) => ({ compound, laps: n })).sort((a, b) => b.laps - a.laps);
}

/** 2.5 → "2,5"; medians may carry a second digit: 2.85 → "2,85". */
export function formatSec(sec: number): string {
  const r = Math.round(sec * 100) / 100;
  return (Number.isInteger(r * 10) ? r.toFixed(1) : r.toFixed(2)).replace(".", ",");
}
