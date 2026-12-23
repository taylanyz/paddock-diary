/**
 * Pace against a teammate: qualifying gap and race pace. Pure; tested in
 * pace.test.ts. Every gap is "teammate − driver" in ms: positive = the driver
 * was faster.
 */

export type QualiTimes = { q1Ms: number | null; q2Ms: number | null; q3Ms: number | null };
export type QualiGap = { segment: "Q1" | "Q2" | "Q3"; ownMs: number; mateMs: number; gapMs: number };

/** Gap in the last qualifying segment where both set a time, so conditions are the same. */
export function qualiGap(own: QualiTimes, mate: QualiTimes): QualiGap | null {
  for (const [segment, key] of [["Q3", "q3Ms"], ["Q2", "q2Ms"], ["Q1", "q1Ms"]] as const) {
    const a = own[key];
    const b = mate[key];
    if (a != null && b != null) return { segment, ownMs: a, mateMs: b, gapMs: b - a };
  }
  return null;
}

export type PaceLap = { lap_number: number; lap_duration: number | null; is_pit_out_lap?: boolean };
export type LapRange = { fromLap: number; toLap: number };

export function median(xs: number[]): number | null {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

/** Slower than this times the driver's own median lap = traffic trouble, damage or a mistake. */
const SLOW_LAP = 1.07;

/**
 * Laps that show pace, lap number → ms. Left out: lap 1, laps into and out of
 * the pits, laps under safety car, VSC or red flag, and very slow laps.
 */
export function cleanLaps(laps: PaceLap[], neutral: LapRange[]): Map<number, number> {
  const pit = new Set<number>();
  for (const l of laps) if (l.is_pit_out_lap) pit.add(l.lap_number).add(l.lap_number - 1);
  const racing = laps.filter(
    (l) =>
      l.lap_duration != null &&
      l.lap_number > 1 &&
      !pit.has(l.lap_number) &&
      !neutral.some((p) => l.lap_number >= p.fromLap && l.lap_number <= p.toLap),
  );
  const typical = median(racing.map((l) => l.lap_duration!));
  return new Map(
    racing.filter((l) => l.lap_duration! <= typical! * SLOW_LAP).map((l) => [l.lap_number, Math.round(l.lap_duration! * 1000)]),
  );
}

export type RacePace = { laps: number; ownMs: number; mateMs: number; gapMs: number };

/** Fewer shared clean laps than this say little about pace. */
export const MIN_SHARED_LAPS = 10;

/**
 * Race pace: average lap over the laps that were clean for BOTH drivers. The
 * same laps mean the same fuel load and track for each of them.
 */
export function racePace(own: Map<number, number>, mate: Map<number, number>): RacePace | null {
  const shared = [...own.keys()].filter((n) => mate.has(n));
  if (shared.length < MIN_SHARED_LAPS) return null;
  const mean = (m: Map<number, number>) => Math.round(shared.reduce((s, n) => s + m.get(n)!, 0) / shared.length);
  const ownMs = mean(own);
  const mateMs = mean(mate);
  return { laps: shared.length, ownMs, mateMs, gapMs: mateMs - ownMs };
}

export type PaceRound = {
  round: number;
  name: string;
  mateId: string;
  quali: QualiGap | null;
  race: RacePace | null;
};

export type GapSummary = { typicalMs: number; faster: number; slower: number; count: number };

/** Typical (median) gap over the rounds that have one, and who was faster how often. */
export function summarizeGaps(gaps: (number | null | undefined)[]): GapSummary | null {
  const xs = gaps.filter((g): g is number => g != null);
  if (xs.length === 0) return null;
  return {
    typicalMs: Math.round(median(xs)!),
    faster: xs.filter((g) => g > 0).length,
    slower: xs.filter((g) => g < 0).length,
    count: xs.length,
  };
}

/** 123 → "0,123" (seconds, no sign). */
export function formatGap(ms: number): string {
  return (Math.abs(ms) / 1000).toFixed(3).replace(".", ",");
}

const NICE = [100, 200, 300, 400, 500, 600, 800, 1000, 1500, 2000, 3000, 5000];

/**
 * Half-height of the gap chart in ms. Freak gaps (a wet or spoiled lap, over
 * five times the usual gap) do not set the scale; those bars are cut and labelled.
 */
export function axisLimit(gaps: number[]): number {
  const abs = gaps.map(Math.abs);
  const usual = median(abs) ?? 0;
  const top = Math.max(0, ...abs.filter((v) => v <= usual * 5));
  return NICE.find((n) => n >= top) ?? top;
}
