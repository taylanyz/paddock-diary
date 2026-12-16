import type { TrackCorner, TrackPoint } from "./types";

/** A raw OpenF1 `location` sample (subset of fields we use). */
export interface LocationSample {
  date: string;
  x: number;
  y: number;
  z: number;
}

/** A raw OpenF1 `laps` row (subset). */
export interface LapRow {
  driver_number: number;
  lap_number: number;
  date_start: string | null;
  lap_duration: number | null;
  is_pit_out_lap: boolean | null;
}

/**
 * Pick a clean, representative lap: not a pit-out lap, has a start time and a
 * duration, and is not slow (safety car, in-lap). Among those, the fastest.
 * Lap 1 is skipped because its start is the standing start, not the line.
 */
export function pickCleanLap(laps: LapRow[]): LapRow | null {
  const timed = laps.filter(
    (l) =>
      l.lap_number > 1 &&
      !l.is_pit_out_lap &&
      l.date_start != null &&
      l.lap_duration != null &&
      l.lap_duration > 0,
  );
  if (timed.length === 0) return null;
  const sorted = [...timed].sort((a, b) => a.lap_duration! - b.lap_duration!);
  return sorted[0];
}

/** Samples inside [start, start + durationSec]. */
export function samplesInLap(
  samples: LocationSample[],
  dateStart: string,
  durationSec: number,
): LocationSample[] {
  const t0 = Date.parse(dateStart);
  const t1 = t0 + durationSec * 1000;
  return samples
    .filter((s) => {
      const t = Date.parse(s.date);
      return t >= t0 && t <= t1;
    })
    .sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
}

/** Drop (0,0,0) glitches and consecutive duplicates. */
export function cleanSamples(samples: LocationSample[]): TrackPoint[] {
  const out: TrackPoint[] = [];
  for (const s of samples) {
    if (s.x === 0 && s.y === 0 && s.z === 0) continue;
    const prev = out[out.length - 1];
    if (prev && prev[0] === s.x && prev[1] === s.y) continue;
    out.push([s.x, s.y, s.z]);
  }
  return out;
}

function perpendicularDistance(p: TrackPoint, a: TrackPoint, b: TrackPoint): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

/**
 * Douglas–Peucker simplification on x/y (z is carried along with each kept
 * point). Iterative to avoid deep recursion on long laps.
 */
export function simplify(points: TrackPoint[], tolerance: number): TrackPoint[] {
  if (points.length <= 2) return points.slice();
  const keep = new Uint8Array(points.length);
  keep[0] = 1;
  keep[points.length - 1] = 1;
  const stack: Array<[number, number]> = [[0, points.length - 1]];
  while (stack.length) {
    const [first, last] = stack.pop()!;
    let maxDist = 0;
    let index = -1;
    for (let i = first + 1; i < last; i++) {
      const d = perpendicularDistance(points[i], points[first], points[last]);
      if (d > maxDist) {
        maxDist = d;
        index = i;
      }
    }
    if (index !== -1 && maxDist > tolerance) {
      keep[index] = 1;
      stack.push([first, index], [index, last]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

export interface Bounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export function bounds(points: Array<[number, number, ...number[]]>): Bounds {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of points) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return { minX, maxX, minY, maxY };
}

/** Rotate (x, y) by `deg` degrees around (cx, cy). */
export function rotate(x: number, y: number, deg: number, cx: number, cy: number): [number, number] {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  const dx = x - cx;
  const dy = y - cy;
  return [cx + dx * c - dy * s, cy + dx * s + dy * c];
}

export interface Projected {
  /** SVG-space points (y down). */
  points: Array<[number, number]>;
  corners: Array<TrackCorner & { sx: number; sy: number; lx: number; ly: number }>;
  width: number;
  height: number;
}

/**
 * Rotate, flip y (track frame is y-up, SVG is y-down) and fit into a box of
 * `size` on the long side with `padding` around it. Aspect ratio is kept.
 */
export function project(
  points: TrackPoint[],
  corners: TrackCorner[],
  rotation: number,
  size = 1000,
  padding = 60,
  labelOffset = 0,
): Projected {
  const b0 = bounds(points);
  const cx = (b0.minX + b0.maxX) / 2;
  const cy = (b0.minY + b0.maxY) / 2;
  const rotated = points.map(([x, y]) => rotate(x, y, rotation, cx, cy));
  const b = bounds(rotated);
  const spanX = b.maxX - b.minX || 1;
  const spanY = b.maxY - b.minY || 1;
  const scale = (size - 2 * padding) / Math.max(spanX, spanY);
  const width = spanX * scale + 2 * padding;
  const height = spanY * scale + 2 * padding;
  const toSvg = (x: number, y: number): [number, number] => [
    padding + (x - b.minX) * scale,
    padding + (b.maxY - y) * scale,
  ];
  return {
    points: rotated.map(([x, y]) => toSvg(x, y)),
    corners: corners.map((c) => {
      const [rx, ry] = rotate(c.x, c.y, rotation, cx, cy);
      const [sx, sy] = toSvg(rx, ry);
      // Label direction: corner angle is in the track frame; rotate with the map
      // and flip y for SVG.
      const a = ((c.angle + rotation) * Math.PI) / 180;
      return { ...c, sx, sy, lx: sx + Math.cos(a) * labelOffset, ly: sy - Math.sin(a) * labelOffset };
    }),
    width,
    height,
  };
}

/** SVG path for a closed polyline. */
export function toPath(points: Array<[number, number]>): string {
  if (points.length === 0) return "";
  const r = (n: number) => Math.round(n * 10) / 10;
  return (
    points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${r(x)} ${r(y)}`).join(" ") + " Z"
  );
}

/**
 * A short segment perpendicular to the track at point `i`, used to draw the
 * start/finish line. Returns [x1, y1, x2, y2] in the same space as `points`.
 */
export function perpendicularAt(
  points: Array<[number, number]>,
  i: number,
  halfLength: number,
): [number, number, number, number] {
  const p = points[i];
  const q = points[(i + 1) % points.length];
  const dx = q[0] - p[0];
  const dy = q[1] - p[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  return [p[0] - nx * halfLength, p[1] - ny * halfLength, p[0] + nx * halfLength, p[1] + ny * halfLength];
}

/** Total length of the closed loop in input units. */
export function loopLength(points: Array<[number, number, ...number[]]>): number {
  let total = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    total += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  return total;
}
