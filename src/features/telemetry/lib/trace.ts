/**
 * Pure helpers that turn OpenF1 car_data samples into a lap trace and align two
 * laps on a common distance grid. No I/O here, so it runs on both server and
 * client and is unit-tested (trace.test.ts).
 */

/** One sample as needed here (a subset of OpenF1 car_data). */
export type CarSample = {
  date: string;
  speed: number;
  throttle: number;
  brake: number;
  n_gear: number;
};

/** One timed lap of a driver, as listed in the lap picker. */
export type LapInfo = {
  lap: number;
  ms: number;
  pitOut: boolean;
};

/** Columnar lap telemetry: index i of every array is the same instant. */
export type LapTrace = {
  lap: number;
  ms: number;
  /** metres from the start/finish line */
  d: number[];
  /** seconds from the start of the lap */
  t: number[];
  speed: number[];
  throttle: number[];
  /** 1 = on, 0 = off (OpenF1 reports brake as 0/100) */
  brake: number[];
  gear: number[];
};

/** Laps are this long or more → outlap/inlap/red flag; not offered as default. */
const SLOW_LAP_FACTOR = 1.25;

/**
 * Timed laps of one driver, fastest first in `fastest`.
 * `laps` keeps running order for the picker.
 */
export function timedLaps(
  rows: { lap_number: number; lap_duration: number | null; date_start: string | null; is_pit_out_lap?: boolean }[],
): { laps: LapInfo[]; fastest: number | null } {
  const laps = rows
    .filter((r) => r.lap_duration != null && r.lap_duration > 0 && r.date_start)
    .map((r) => ({ lap: r.lap_number, ms: Math.round(r.lap_duration! * 1000), pitOut: !!r.is_pit_out_lap }))
    .sort((a, b) => a.lap - b.lap);
  const candidates = laps.filter((l) => !l.pitOut);
  const best = (candidates.length ? candidates : laps).reduce<LapInfo | null>(
    (min, l) => (!min || l.ms < min.ms ? l : min),
    null,
  );
  return { laps, fastest: best?.lap ?? null };
}

/** True when a lap is much slower than the driver's best (in/out lap, SC...). */
export function isSlowLap(lap: LapInfo, laps: LapInfo[]): boolean {
  const best = Math.min(...laps.map((l) => l.ms));
  return lap.ms > best * SLOW_LAP_FACTOR;
}

/**
 * Build a lap trace from raw samples.
 *
 * Distance is integrated from speed (trapezoid rule), because car_data has no
 * distance. Integration drifts by a few tens of metres per lap, so when the
 * circuit length is known the trace is scaled to it; this keeps two drivers'
 * laps comparable point by point.
 */
export function buildLapTrace(
  samples: CarSample[],
  lap: { lap: number; ms: number; start: string },
  lengthM?: number | null,
): LapTrace | null {
  const t0 = Date.parse(lap.start);
  const dur = lap.ms / 1000;
  const pts = samples
    .map((s) => ({ ...s, t: (Date.parse(s.date) - t0) / 1000 }))
    .filter((s) => Number.isFinite(s.t) && s.t >= 0 && s.t <= dur)
    .sort((a, b) => a.t - b.t);
  if (pts.length < 10) return null;

  const trace: LapTrace = { lap: lap.lap, ms: lap.ms, d: [], t: [], speed: [], throttle: [], brake: [], gear: [] };
  const push = (t: number, d: number, s: (typeof pts)[number]) => {
    trace.t.push(t);
    trace.d.push(d);
    trace.speed.push(s.speed);
    trace.throttle.push(clamp(s.throttle, 0, 100));
    trace.brake.push(s.brake > 0 ? 1 : 0);
    trace.gear.push(s.n_gear);
  };

  // The car is already moving when the lap starts: anchor a point at t = 0.
  const first = pts[0];
  push(0, 0, first);
  let d = (first.speed / 3.6) * first.t;
  let prev = first;
  if (first.t > 0) push(first.t, d, first);
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    d += ((prev.speed + p.speed) / 2 / 3.6) * (p.t - prev.t);
    if (p.t > prev.t) push(p.t, d, p);
    prev = p;
  }
  // …and close the lap at t = duration.
  d += (prev.speed / 3.6) * (dur - prev.t);
  if (dur > prev.t) push(dur, d, prev);

  const k = lengthM && lengthM > 0 && d > 0 ? lengthM / d : 1;
  trace.d = trace.d.map((x) => round(x * k, 1));
  trace.t = trace.t.map((x) => round(x, 3));
  return trace;
}

/** Two laps on one distance grid, ready for uPlot (x = trace.x). */
export type AlignedLaps = {
  x: number[];
  a: { speed: number[]; throttle: number[]; brake: number[]; gear: number[]; t: number[] };
  b: { speed: number[]; throttle: number[]; brake: number[]; gear: number[]; t: number[] };
  /** seconds B is behind A at each distance (positive: A ahead) */
  delta: number[];
};

/** Resample both laps every `stepM` metres over their common distance. */
export function alignLaps(a: LapTrace, b: LapTrace, stepM = 2): AlignedLaps {
  const end = round(Math.min(a.d[a.d.length - 1], b.d[b.d.length - 1]), 1);
  const x: number[] = [];
  for (let v = 0; v <= end; v += stepM) x.push(Math.round(v * 10) / 10);
  if (x[x.length - 1] < end) x.push(end);

  const ra = resample(a, x);
  const rb = resample(b, x);
  const delta = x.map((_, i) => round(rb.t[i] - ra.t[i], 3));
  return { x, a: ra, b: rb, delta };
}

function resample(tr: LapTrace, x: number[]) {
  const out = { speed: [] as number[], throttle: [] as number[], brake: [] as number[], gear: [] as number[], t: [] as number[] };
  let j = 0;
  const n = tr.d.length;
  for (const xv of x) {
    while (j < n - 2 && tr.d[j + 1] < xv) j++;
    const d0 = tr.d[j];
    const d1 = tr.d[j + 1];
    const f = d1 > d0 ? clamp((xv - d0) / (d1 - d0), 0, 1) : 0;
    const lerp = (arr: number[]) => arr[j] + (arr[j + 1] - arr[j]) * f;
    out.speed.push(round(lerp(tr.speed), 1));
    out.throttle.push(round(lerp(tr.throttle), 1));
    out.t.push(round(lerp(tr.t), 4));
    // Gear and brake are discrete: hold the earlier sample.
    const k = f < 1 ? j : j + 1;
    out.brake.push(tr.brake[k]);
    out.gear.push(tr.gear[k]);
  }
  return out;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round = (v: number, digits: number) => {
  const p = 10 ** digits;
  return Math.round(v * p) / p;
};
