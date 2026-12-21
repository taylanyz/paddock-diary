/**
 * Ghost car: pure helpers that turn two laps of OpenF1 location samples into
 * "where is each car now" and "how far ahead is one of them". No I/O, so it
 * runs on server and client and is unit-tested (ghost.test.ts).
 *
 * Times are milliseconds from the start of each lap. Positions are in OpenF1's
 * track frame (≈1/10 m), the same frame as `Circuit.trackOutline`.
 */

/** [t ms from lap start, x, y] */
export type GhostSample = [t: number, x: number, y: number];

/** One lap, columnar, ready for interpolation. */
export type GhostLap = {
  ms: number;
  t: number[];
  x: number[];
  y: number[];
  /**
   * share of the lap covered at t[i]: 0 at t = 0, 1 at t = ms. Margin samples
   * fall slightly below 0 / above 1; values are clamped when read, not here,
   * so interpolation around the start and the finish stays linear.
   */
  f: number[];
};

/**
 * Raw location rows → samples of one lap. Drops (0, 0, 0) rows (OpenF1's
 * "no position" value), keeps `marginMs` on both sides of the lap (lap start
 * times are approximate), sorts by time and drops duplicate instants.
 */
export function cleanSamples(
  rows: { date: string; x: number; y: number; z: number }[],
  lapStart: string,
  lapMs: number,
  marginMs = 1_000,
): GhostSample[] {
  const t0 = Date.parse(lapStart);
  const out: GhostSample[] = [];
  for (const r of rows) {
    if (r.x === 0 && r.y === 0 && r.z === 0) continue;
    const t = Date.parse(r.date) - t0;
    if (!Number.isFinite(t) || t < -marginMs || t > lapMs + marginMs) continue;
    out.push([t, Math.round(r.x), Math.round(r.y)]);
  }
  out.sort((a, b) => a[0] - b[0]);
  return out.filter((s, i) => i === 0 || s[0] !== out[i - 1][0]);
}

/** Cumulative path length along the samples (same units as x/y). */
export function cumulativeDistance(samples: GhostSample[]): number[] {
  const d: number[] = [];
  let sum = 0;
  samples.forEach((s, i) => {
    if (i) sum += Math.hypot(s[1] - samples[i - 1][1], s[2] - samples[i - 1][2]);
    d.push(sum);
  });
  return d;
}

/** Linear interpolation of `ys` at `x` over ascending `xs`, clamped at the ends. */
export function interpolate(xs: number[], ys: number[], x: number): number {
  const n = xs.length;
  if (!n) return NaN;
  if (x <= xs[0]) return ys[0];
  if (x >= xs[n - 1]) return ys[n - 1];
  let lo = 0, hi = n - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (xs[mid] <= x) lo = mid;
    else hi = mid;
  }
  const span = xs[hi] - xs[lo];
  const k = span > 0 ? (x - xs[lo]) / span : 0;
  return ys[lo] + (ys[hi] - ys[lo]) * k;
}

/**
 * Builds a lap from cleaned samples. The distance along the car's own path is
 * normalised so that 0 = where the car was at t = 0 and 1 = where it was at
 * t = lapMs. Each lap uses its own line, so two drivers' laps are compared by
 * share of the lap rather than by raw metres (lines and GPS noise differ).
 * Returns null with too few samples to say anything.
 */
export function buildGhostLap(samples: GhostSample[], lapMs: number): GhostLap | null {
  if (samples.length < 10 || lapMs <= 0) return null;
  const t = samples.map((s) => s[0]);
  const d = cumulativeDistance(samples);
  const d0 = interpolate(t, d, 0);
  const d1 = interpolate(t, d, lapMs);
  if (!(d1 > d0)) return null;
  const f = d.map((v) => (v - d0) / (d1 - d0));
  return { ms: lapMs, t, x: samples.map((s) => s[1]), y: samples.map((s) => s[2]), f };
}

/** Car position at `ms` from lap start; it waits at the line after the lap. */
export function positionAt(lap: GhostLap, ms: number): [number, number] {
  const t = clamp(ms, 0, lap.ms);
  return [interpolate(lap.t, lap.x, t), interpolate(lap.t, lap.y, t)];
}

/** Share of the lap covered at `ms` (0…1). */
export function fractionAt(lap: GhostLap, ms: number): number {
  return clamp(interpolate(lap.t, lap.f, clamp(ms, 0, lap.ms)), 0, 1);
}

/** Time (ms) at which the car first covered share `f` of its lap. */
export function timeAtFraction(lap: GhostLap, f: number): number {
  const { t, f: fs } = lap;
  if (f <= 0) return 0;
  if (f >= 1) return lap.ms;
  // fs is non-decreasing: find the first index with fs[i] >= f.
  let lo = 0, hi = fs.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (fs[mid] >= f) hi = mid;
    else lo = mid + 1;
  }
  if (lo === 0) return clamp(t[0], 0, lap.ms);
  const span = fs[lo] - fs[lo - 1];
  const k = span > 0 ? (f - fs[lo - 1]) / span : 0;
  return clamp(t[lo - 1] + (t[lo] - t[lo - 1]) * k, 0, lap.ms);
}

/**
 * Gap between the two cars at `ms` into both laps, in ms.
 *
 * Take car A's progress now (share of the lap), and ask when car B reached the
 * same point: delta = tB(fA) − tA.
 *   > 0: B got there later → A is ahead by delta.
 *   < 0: B passed that point |delta| ago → B is ahead.
 * Once A has finished, tA stays at A's lap time, so the gap settles at the
 * final difference msB − msA.
 */
export function deltaAt(a: GhostLap, b: GhostLap, ms: number): number {
  const tA = clamp(ms, 0, a.ms);
  return timeAtFraction(b, fractionAt(a, tA)) - tA;
}

/** "VER +0,214 sn önde" style, Turkish decimals. Null when too close to call. */
export function formatDelta(deltaMs: number, codeA: string, codeB: string): { leader: string | null; text: string } {
  const abs = Math.abs(deltaMs);
  const secs = (abs / 1000).toFixed(3).replace(".", ",");
  if (abs < 0.5) return { leader: null, text: "Eşit" };
  return { leader: deltaMs > 0 ? codeA : codeB, text: `+${secs} sn önde` };
}

/** Lap clock: 1:23.456 */
export function formatLapClock(ms: number): string {
  const v = Math.max(0, Math.round(ms));
  const m = Math.floor(v / 60_000);
  return `${m}:${((v % 60_000) / 1000).toFixed(3).padStart(6, "0")}`;
}

function clamp(v: number, lo: number, hi: number) {
  return v < lo ? lo : v > hi ? hi : v;
}
