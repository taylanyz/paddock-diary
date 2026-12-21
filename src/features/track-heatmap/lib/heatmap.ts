/**
 * Track heat map: pure helpers shared by the builder (server) and the panel
 * (browser). No I/O, unit-tested in heatmap.test.ts.
 *
 * Positions are in OpenF1's track frame (≈1/10 m), the same frame as
 * `Circuit.trackOutline`. Along-track positions `s` are in the same units,
 * measured from the start/finish line (the outline's first point) in driving
 * direction.
 */

export type XY = [number, number];

/** Track frame units per metre (OpenF1 location is ≈ decimetres). */
export const UNITS_PER_M = 10;

/* ───────────── Outline geometry ───────────── */

/** The outline resampled at a fixed step, with cumulative distance. */
export type Loop = {
  /** points every `step` units; the loop closes from the last back to the first */
  x: number[];
  y: number[];
  /** along-track position of each point (s[0] = 0) */
  s: number[];
  /** total loop length */
  length: number;
};

/**
 * Resamples a closed outline (first point = start/finish line) so that points
 * are `step` units apart. The outline as stored is simplified and very uneven
 * (one point per straight), which would make bins uneven too.
 */
export function resampleLoop(points: [number, number, ...number[]][], step: number): Loop {
  const pts = points.map((p) => [p[0], p[1]] as XY);
  if (pts.length < 2) return { x: pts.map((p) => p[0]), y: pts.map((p) => p[1]), s: pts.map(() => 0), length: 0 };
  const closed = [...pts, pts[0]];
  const cum = [0];
  for (let i = 1; i < closed.length; i++) cum.push(cum[i - 1] + dist(closed[i - 1], closed[i]));
  const length = cum[cum.length - 1];
  const n = Math.max(3, Math.round(length / step));
  const out: Loop = { x: [], y: [], s: [], length };
  let j = 0;
  for (let k = 0; k < n; k++) {
    const target = (k * length) / n;
    while (j < cum.length - 2 && cum[j + 1] < target) j++;
    const span = cum[j + 1] - cum[j];
    const f = span > 0 ? (target - cum[j]) / span : 0;
    out.x.push(closed[j][0] + (closed[j + 1][0] - closed[j][0]) * f);
    out.y.push(closed[j][1] + (closed[j + 1][1] - closed[j][1]) * f);
    out.s.push(target);
  }
  return out;
}

export type Projection = {
  /** along-track position, 0 ≤ s < length */
  s: number;
  /** distance from the outline (units) */
  d: number;
  /** segment index, usable as `hint` for the next sample */
  seg: number;
};

/**
 * Nearest point on the loop. With `hint` (the previous sample's segment) only
 * segments within `window` of it are searched, so a car on a crossing (Suzuka)
 * does not jump to the other branch. Without it the whole loop is searched.
 */
export function projectToLoop(loop: Loop, x: number, y: number, hint?: number, window = 40): Projection {
  const n = loop.x.length;
  let best: Projection = { s: 0, d: Infinity, seg: 0 };
  const visit = (i: number) => {
    const a = (i + n) % n;
    const b = (a + 1) % n;
    const ax = loop.x[a], ay = loop.y[a];
    const dx = loop.x[b] - ax, dy = loop.y[b] - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? clamp(((x - ax) * dx + (y - ay) * dy) / len2, 0, 1) : 0;
    const px = ax + dx * t, py = ay + dy * t;
    const d = Math.hypot(x - px, y - py);
    if (d < best.d) {
      const segLen = b === 0 ? loop.length - loop.s[a] : loop.s[b] - loop.s[a];
      best = { s: (loop.s[a] + segLen * t) % loop.length, d, seg: a };
    }
  };
  if (hint === undefined || n <= 2 * window) for (let i = 0; i < n; i++) visit(i);
  else for (let i = hint - window; i <= hint + window; i++) visit(i);
  return best;
}

/** Forward distance from `from` to `to` along the loop (0 ≤ result < length). */
export function aheadOf(from: number, to: number, length: number): number {
  return (((to - from) % length) + length) % length;
}

/** Shortest along-track distance between two positions, either direction. */
export function loopGap(a: number, b: number, length: number): number {
  const f = aheadOf(a, b, length);
  return Math.min(f, length - f);
}

/** Point of the loop at along-track position `s`. */
export function pointAt(loop: Loop, s: number): XY {
  const n = loop.x.length;
  const v = ((s % loop.length) + loop.length) % loop.length;
  const step = loop.length / n;
  const i = Math.min(n - 1, Math.floor(v / step));
  const j = (i + 1) % n;
  const f = (v - i * step) / step;
  return [loop.x[i] + (loop.x[j] - loop.x[i]) * f, loop.y[i] + (loop.y[j] - loop.y[i]) * f];
}

/* ───────────── Corners ───────────── */

export type CornerPos = { label: string; s: number };

/** Corner labels ("T1", "T9a") with their along-track position, in lap order. */
export function cornerPositions(loop: Loop, corners: { number: number; letter?: string; x: number; y: number }[]): CornerPos[] {
  return corners
    .map((c) => ({ label: `T${c.number}${c.letter ?? ""}`, s: projectToLoop(loop, c.x, c.y).s }))
    .sort((a, b) => a.s - b.s);
}

/**
 * The corner a point belongs to: the first corner at most `ahead` units
 * ahead (braking happens before the corner), else the nearest one within
 * `near` units in either direction. Null on a long straight.
 */
export function cornerFor(corners: CornerPos[], s: number, length: number, ahead: number, near: number): CornerPos | null {
  let best: CornerPos | null = null;
  let bestAhead = Infinity;
  for (const c of corners) {
    const f = aheadOf(s, c.s, length);
    if (f <= ahead && f < bestAhead) {
      best = c;
      bestAhead = f;
    }
  }
  if (best) return best;
  let bestGap = Infinity;
  for (const c of corners) {
    const g = loopGap(s, c.s, length);
    if (g <= near && g < bestGap) {
      best = c;
      bestGap = g;
    }
  }
  return best;
}

/** "T5–T6" for a point on the straight between two corners (null without corners). */
export function straightLabel(corners: CornerPos[], s: number, length: number): string | null {
  if (!corners.length) return null;
  let next = corners[0], best = Infinity;
  for (const c of corners) {
    const f = aheadOf(s, c.s, length);
    if (f < best) {
      best = f;
      next = c;
    }
  }
  const prev = corners[(corners.indexOf(next) - 1 + corners.length) % corners.length];
  return prev === next ? next.label : `${prev.label}–${next.label}`;
}

/* ───────────── One driver's lap along the track ───────────── */

/** One car_data sample with its interpolated position. t in ms from lap start. */
export type LapSample = { t: number; x: number; y: number; speed: number; brake: number };

/** Per-bin values of one lap (NaN where the lap has no data). */
export type BinnedLap = { speed: number[]; brake: number[]; decel: number[] };

/**
 * car_data rows + location rows of one lap → samples with a position. Each
 * car_data sample gets the location interpolated at its instant; samples
 * outside the location data are dropped. Times are ms from `lapStart`.
 */
export function joinSamples(
  car: { date: string; speed: number; brake: number }[],
  loc: { date: string; x: number; y: number; z?: number }[],
  lapStart: string,
): LapSample[] {
  const t0 = Date.parse(lapStart);
  const L = loc
    .filter((r) => r.x !== 0 || r.y !== 0 || (r.z ?? 0) !== 0)
    .map((r) => ({ t: Date.parse(r.date) - t0, x: r.x, y: r.y }))
    .filter((r) => Number.isFinite(r.t))
    .sort((a, b) => a.t - b.t);
  if (L.length < 2) return [];
  const out: LapSample[] = [];
  let j = 0;
  const rows = car
    .map((r) => ({ t: Date.parse(r.date) - t0, speed: r.speed, brake: r.brake > 0 ? 1 : 0 }))
    .filter((r) => Number.isFinite(r.t))
    .sort((a, b) => a.t - b.t);
  for (const r of rows) {
    if (r.t < L[0].t || r.t > L[L.length - 1].t) continue;
    while (j < L.length - 2 && L[j + 1].t < r.t) j++;
    const a = L[j], b = L[j + 1];
    if (b.t - a.t > 2_000) continue; // hole in location data
    const f = b.t > a.t ? (r.t - a.t) / (b.t - a.t) : 0;
    out.push({ t: r.t, x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, speed: r.speed, brake: r.brake });
  }
  return out;
}

/**
 * A lap's samples → values at each bin centre. Positions are projected on the
 * loop and unwrapped across the line, so a lap that starts slightly before the
 * line and ends slightly after it still covers every bin once.
 *
 * Speed is linear between samples, brake holds the earlier sample (it is
 * on/off), deceleration is −Δv/Δt between neighbouring samples in m/s².
 */
export function binLap(loop: Loop, samples: LapSample[], bins: number): BinnedLap | null {
  if (samples.length < 10) return null;
  const L = loop.length;
  const u: number[] = [];
  const keep: LapSample[] = [];
  let hint: number | undefined;
  let prevS = 0;
  for (const p of samples) {
    const pr = projectToLoop(loop, p.x, p.y, hint);
    hint = pr.seg;
    let v: number;
    if (!u.length) v = pr.s > L / 2 ? pr.s - L : pr.s; // car still before the line
    else {
      let delta = pr.s - prevS;
      if (delta < -L / 2) delta += L;
      if (delta > L / 2) delta -= L;
      v = u[u.length - 1] + delta;
    }
    prevS = pr.s;
    // GPS noise can step back a little: keep the sequence increasing.
    if (u.length && v <= u[u.length - 1]) continue;
    u.push(v);
    keep.push(p);
  }
  if (keep.length < 10) return null;

  const decelAt = keep.map((p, i) => {
    const a = keep[Math.max(0, i - 1)], b = keep[Math.min(keep.length - 1, i + 1)];
    const dt = (b.t - a.t) / 1000;
    return dt > 0 ? -((b.speed - a.speed) / 3.6) / dt : 0;
  });

  const out: BinnedLap = { speed: [], brake: [], decel: [] };
  const w = L / bins;
  let j = 0;
  for (let b = 0; b < bins; b++) {
    // A bin centre can be covered at c (normal) or c − L / c + L (laps that
    // start late or end early): use whichever lies inside the lap's span.
    const c0 = (b + 0.5) * w;
    const c = [c0, c0 - L, c0 + L].find((v) => v >= u[0] && v <= u[u.length - 1]);
    if (c === undefined) {
      out.speed.push(NaN);
      out.brake.push(NaN);
      out.decel.push(NaN);
      continue;
    }
    if (c < u[j]) j = 0;
    while (j < u.length - 2 && u[j + 1] < c) j++;
    const span = u[j + 1] - u[j];
    // Samples ~20 m apart at speed; a much bigger gap is missing data.
    if (span > 120 * UNITS_PER_M) {
      out.speed.push(NaN);
      out.brake.push(NaN);
      out.decel.push(NaN);
      continue;
    }
    const f = span > 0 ? clamp((c - u[j]) / span, 0, 1) : 0;
    out.speed.push(keep[j].speed + (keep[j + 1].speed - keep[j].speed) * f);
    out.brake.push(f < 1 ? keep[j].brake : keep[j + 1].brake);
    out.decel.push(decelAt[j] + (decelAt[j + 1] - decelAt[j]) * f);
  }
  return out;
}

/* ───────────── Aggregation ───────────── */

export type BrakeBins = {
  bins: number;
  /** drivers with data in each bin */
  count: number[];
  /** share of those drivers braking (0…1) */
  share: number[];
  /** mean speed, km/h */
  speed: number[];
  /** mean deceleration, m/s² (negative = accelerating) */
  decel: number[];
};

/** Mean over drivers, bin by bin, ignoring NaN. */
export function aggregateLaps(laps: BinnedLap[], bins: number): BrakeBins {
  const out: BrakeBins = { bins, count: [], share: [], speed: [], decel: [] };
  for (let b = 0; b < bins; b++) {
    let n = 0, br = 0, sp = 0, de = 0;
    for (const l of laps) {
      if (!Number.isFinite(l.brake[b])) continue;
      n++;
      br += l.brake[b];
      sp += l.speed[b];
      de += l.decel[b];
    }
    out.count.push(n);
    out.share.push(n ? round(br / n, 3) : 0);
    out.speed.push(n ? round(sp / n, 1) : NaN);
    out.decel.push(n ? round(de / n, 2) : NaN);
  }
  return out;
}

export type BrakeZone = {
  /** rank by speed lost, 1 = biggest stop */
  rank: number;
  corner: string | null;
  /** along-track start and end (units) */
  from: number;
  to: number;
  /** mean speed when braking starts and lowest mean speed after it, km/h */
  entry: number;
  min: number;
  /** drivers who braked in the zone */
  drivers: number;
  /** strongest mean deceleration in the zone, g */
  peakG: number;
};

/**
 * Braking zones: runs of bins where at least `threshold` of the drivers
 * brake (short gaps bridged), at least `minBins` long. Entry speed is the top
 * mean speed just before the zone, min speed the lowest mean speed from the
 * zone to a little after it (the apex). Sorted by speed lost.
 */
export function brakeZones(
  agg: BrakeBins,
  laps: BinnedLap[],
  length: number,
  corners: CornerPos[],
  opts: { threshold?: number; gapBins?: number; minBins?: number } = {},
): BrakeZone[] {
  const { threshold = 0.5, gapBins = 2, minBins = 2 } = opts;
  const n = agg.bins;
  const on = agg.share.map((v, i) => agg.count[i] > 0 && v >= threshold);
  if (!on.some(Boolean)) return [];
  if (on.every(Boolean)) return [];

  // Start the scan at a bin that is off, so a zone across the line stays whole.
  const start = on.findIndex((v) => !v);
  const runs: [number, number][] = [];
  let cur: [number, number] | null = null;
  let gap = 0;
  for (let k = 1; k <= n; k++) {
    const i = (start + k) % n;
    if (on[i]) {
      if (cur && gap <= gapBins) cur[1] = start + k;
      else {
        if (cur) runs.push(cur);
        cur = [start + k, start + k];
      }
      gap = 0;
    } else gap++;
  }
  if (cur) runs.push(cur);

  const w = length / n;
  const before = Math.max(1, Math.round((40 * UNITS_PER_M) / w));
  const after = Math.max(1, Math.round((60 * UNITS_PER_M) / w));
  const at = (k: number) => ((k % n) + n) % n;

  const zones = runs
    .filter(([a, b]) => b - a + 1 >= minBins)
    .map(([a, b]) => {
      let entry = -Infinity;
      for (let k = a - before; k <= a; k++) if (Number.isFinite(agg.speed[at(k)])) entry = Math.max(entry, agg.speed[at(k)]);
      let min = Infinity, peak = -Infinity;
      for (let k = a; k <= b + after; k++) if (Number.isFinite(agg.speed[at(k)])) min = Math.min(min, agg.speed[at(k)]);
      for (let k = a; k <= b; k++) if (Number.isFinite(agg.decel[at(k)])) peak = Math.max(peak, agg.decel[at(k)]);
      let drivers = 0;
      for (const l of laps) {
        for (let k = a; k <= b; k++) if (l.brake[at(k)] === 1) {
          drivers++;
          break;
        }
      }
      const from = at(a) * w;
      const to = (at(b) + 1) * w;
      const corner = cornerFor(corners, to, length, 150 * UNITS_PER_M, 250 * UNITS_PER_M);
      return {
        rank: 0,
        corner: corner?.label ?? null,
        from: round(from, 0),
        to: round(to % length, 0),
        entry: Math.round(Number.isFinite(entry) ? entry : 0),
        min: Math.round(Number.isFinite(min) ? min : 0),
        drivers,
        peakG: Number.isFinite(peak) ? round(peak / 9.81, 1) : 0,
      };
    })
    .sort((p, q) => q.entry - q.min - (p.entry - p.min));
  zones.forEach((z, i) => (z.rank = i + 1));
  return zones;
}

/* ───────────── Overtakes ───────────── */

export type PlacedPass = {
  t: number;
  lap: number;
  /** car numbers */
  by: number;
  on: number;
  /** codes, for the list */
  byCode: string;
  onCode: string;
  s: number;
  x: number;
  y: number;
  corner: string | null;
};

export type PassGroup = { corner: string; count: number; s: number; laps: number[] };

/** Passes per corner (or straight label), most first; unlabelled ones go to "Pist". */
export function groupPasses(passes: PlacedPass[], corners: CornerPos[]): PassGroup[] {
  const m = new Map<string, PassGroup>();
  for (const p of passes) {
    const key = p.corner ?? "Pist";
    const g = m.get(key) ?? {
      corner: key,
      count: 0,
      s: corners.find((c) => c.label === key)?.s ?? p.s,
      laps: [],
    };
    g.count++;
    g.laps.push(p.lap);
    m.set(key, g);
  }
  return [...m.values()].sort((a, b) => b.count - a.count || a.s - b.s);
}

/** True when `t` falls in one of the car's pit lane windows (with margin). */
export function inPit(windows: [number, number][], t: number, marginMs = 5_000): boolean {
  return windows.some(([a, b]) => t >= a - marginMs && t <= b + marginMs);
}

/**
 * Position gains from the stored replay's running order, for races where
 * OpenF1 has no `overtakes`. Each gain of a place is one "pass"; the car it
 * was taken from is whoever held that place just before.
 */
export function positionGains(drivers: { number: number; pos: [number, number][] }[]): { t: number; by: number; on: number }[] {
  const out: { t: number; by: number; on: number }[] = [];
  const holderAt = (place: number, t: number, except: number) => {
    for (const d of drivers) {
      if (d.number === except) continue;
      let p: number | null = null;
      for (const [tt, v] of d.pos) {
        if (tt >= t) break;
        p = v;
      }
      if (p === place) return d.number;
    }
    return -1;
  };
  for (const d of drivers) {
    for (let i = 1; i < d.pos.length; i++) {
      const [t, p] = d.pos[i];
      const prev = d.pos[i - 1][1];
      if (p < prev) for (let place = p; place < prev; place++) out.push({ t, by: d.number, on: holderAt(place, t, d.number) });
    }
  }
  return out.sort((a, b) => a.t - b.t);
}

/* ───────────── View helpers ───────────── */

/** Low → high ramp (teal → amber → red, the elevation tokens), v in 0…1. */
export function heatColor(v: number): string {
  const stops: [number, [number, number, number]][] = [
    [0, [0x2f, 0xd3, 0xc0]],
    [0.5, [0xff, 0xb0, 0x20]],
    [1, [0xff, 0x3b, 0x30]],
  ];
  const x = clamp(v, 0, 1);
  const i = x <= 0.5 ? 0 : 1;
  const [a, ca] = stops[i];
  const [b, cb] = stops[i + 1];
  const f = (x - a) / (b - a);
  const c = ca.map((q, k) => Math.round(q + (cb[k] - q) * f));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

/** Light smoothing over neighbouring bins (wraps around the line). */
export function smoothLoop(values: number[], radius: number): number[] {
  const n = values.length;
  return values.map((_, i) => {
    let sum = 0, cnt = 0;
    for (let k = -radius; k <= radius; k++) {
      const v = values[(((i + k) % n) + n) % n];
      if (Number.isFinite(v)) {
        sum += v;
        cnt++;
      }
    }
    return cnt ? sum / cnt : NaN;
  });
}

function dist(a: XY, b: XY): number {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round = (v: number, digits: number) => {
  const p = 10 ** digits;
  return Math.round(v * p) / p;
};
