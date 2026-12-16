import { rotate } from "./geometry";
import type { TrackOutline } from "./types";

/**
 * 3D view of a stored outline: a ribbon at real elevation, seen from a camera
 * that orbits the track. Pure functions, used by the client TrackViewer.
 *
 * OpenF1 coordinates are in decimetres (Spa: ~1020 units ≈ 102 m of climb),
 * so x/y/z share one scale and 1x exaggeration is the true shape.
 */

export interface Prepared3D {
  /** Map frame: centred, y down, longest half-span = 1. */
  pts: { x: number; y: number; h: number; nx: number; ny: number; d: number; z: number }[];
  /** Max distance of a point from the centre (for a stable fit while rotating). */
  radius: number;
  zMin: number;
  zMax: number;
  /** Total loop length in OpenF1 units (dm). */
  length: number;
  /** Normalised elevation span (h of the highest point). */
  hSpan: number;
  /** Index into pts of each corner, with its label. */
  corners: { i: number; label: string }[];
}

export function prepare3D(outline: TrackOutline): Prepared3D {
  const raw = outline.points;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, zMin = Infinity, zMax = -Infinity;
  for (const [x, y, z] of raw) {
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    zMin = Math.min(zMin, z); zMax = Math.max(zMax, z);
  }
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const rot = raw.map(([x, y]) => rotate(x, y, outline.rotation, cx, cy));
  let half = 0;
  for (const [x, y] of rot) half = Math.max(half, Math.abs(x - cx), Math.abs(y - cy));
  const k = 1 / (half || 1);

  const n = raw.length;
  let d = 0;
  const pts = rot.map(([x, y], i) => {
    if (i > 0) d += Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]);
    return { x: (x - cx) * k, y: -(y - cy) * k, h: (raw[i][2] - zMin) * k, nx: 0, ny: 0, d, z: raw[i][2] };
  });
  const length = d + Math.hypot(raw[0][0] - raw[n - 1][0], raw[0][1] - raw[n - 1][1]);

  let radius = 0;
  for (let i = 0; i < n; i++) {
    const a = pts[(i - 1 + n) % n];
    const b = pts[(i + 1) % n];
    const tx = b.x - a.x;
    const ty = b.y - a.y;
    const len = Math.hypot(tx, ty) || 1;
    pts[i].nx = -ty / len;
    pts[i].ny = tx / len;
    radius = Math.max(radius, Math.hypot(pts[i].x, pts[i].y));
  }

  const corners = outline.corners.map((c) => {
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < n; i++) {
      const dd = (raw[i][0] - c.x) ** 2 + (raw[i][1] - c.y) ** 2;
      if (dd < bestD) {
        bestD = dd;
        best = i;
      }
    }
    return { i: best, label: `${c.number}${c.letter}` };
  });

  return { pts, radius, zMin, zMax, length, hSpan: (zMax - zMin) * k, corners };
}

/** Exaggeration that makes the climb readable (≈12% of the map size), 1–10. */
export function autoExaggeration(p: Prepared3D): number {
  if (p.hSpan <= 0) return 1;
  return Math.max(1, Math.min(10, Math.round(0.12 / p.hSpan)));
}

/** Elevation ramp (CLAUDE.md §8.3): low teal → mid amber → high red. */
export function elevationColor(t: number): string {
  const stops = [
    [0x2f, 0xd3, 0xc0],
    [0xff, 0xb0, 0x20],
    [0xff, 0x3b, 0x30],
  ];
  const u = Math.max(0, Math.min(1, t)) * 2;
  const i = Math.min(1, Math.floor(u));
  const f = u - i;
  const [a, b] = [stops[i], stops[i + 1]];
  const c = a.map((v, j) => Math.round(v + (b[j] - v) * f));
  return `rgb(${c[0]} ${c[1]} ${c[2]})`;
}

export interface View3D {
  /** Orbit angle around the vertical axis, radians. */
  yaw: number;
  /** Camera height above the horizon, radians (π/2 = straight down). */
  tilt: number;
  exaggeration: number;
}

export interface Scene3D {
  segments: { key: number; top: string; wall: string; color: string; wallOpacity: number }[];
  ground: string;
  start: [number, number, number, number];
  corners: { label: string; x: number; y: number }[];
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const pt = (q: readonly number[]) => `${r1(q[0])} ${r1(q[1])}`;

/** Project the prepared track into a W×H box for one camera view. */
export function buildScene(p: Prepared3D, view: View3D, W: number, H: number, ribbon = 0.016): Scene3D {
  const c = Math.cos(view.yaw);
  const s = Math.sin(view.yaw);
  const st = Math.sin(view.tilt);
  const ct = Math.cos(view.tilt);
  const ex = view.exaggeration;
  const hTop = p.hSpan * ex;
  const pad = 24;
  const scale = Math.min((W / 2 - pad) / p.radius, (H - 2 * pad) / (2 * p.radius * st + hTop * ct));
  // Centre the drawn track in the box. Scale stays fixed while orbiting,
  // only the offset follows the projected bounds.
  const raw = (x: number, y: number, h: number): [number, number, number] => {
    const xr = x * c - y * s;
    const yr = x * s + y * c;
    const he = h * ex;
    return [xr * scale, (yr * st - he * ct) * scale, yr * ct + he * st];
  };
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const q of p.pts) {
    for (const hh of [0, q.h]) {
      const [x, y] = raw(q.x, q.y, hh);
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
  }
  const ox = W / 2 - (minX + maxX) / 2;
  const oy = H / 2 - (minY + maxY) / 2;

  /** → [screenX, screenY, depth (bigger = nearer)] */
  const proj = (x: number, y: number, h: number): [number, number, number] => {
    const [a, b, d] = raw(x, y, h);
    return [ox + a, oy + b, d];
  };

  const n = p.pts.length;
  const segments = [];
  for (let i = 0; i < n; i++) {
    const a = p.pts[i];
    const b = p.pts[(i + 1) % n];
    const La = proj(a.x + a.nx * ribbon, a.y + a.ny * ribbon, a.h);
    const Ra = proj(a.x - a.nx * ribbon, a.y - a.ny * ribbon, a.h);
    const Lb = proj(b.x + b.nx * ribbon, b.y + b.ny * ribbon, b.h);
    const Rb = proj(b.x - b.nx * ribbon, b.y - b.ny * ribbon, b.h);
    const Ca = proj(a.x, a.y, a.h);
    const Cb = proj(b.x, b.y, b.h);
    const Ga = proj(a.x, a.y, 0);
    const Gb = proj(b.x, b.y, 0);
    const t = p.hSpan > 0 ? (a.h + b.h) / 2 / p.hSpan : 0;
    segments.push({
      key: i,
      depth: (Ca[2] + Cb[2]) / 2,
      top: `M${pt([La[0], La[1]])}L${pt([Lb[0], Lb[1]])}L${pt([Rb[0], Rb[1]])}L${pt([Ra[0], Ra[1]])}Z`,
      wall: `M${pt([Ca[0], Ca[1]])}L${pt([Cb[0], Cb[1]])}L${pt([Gb[0], Gb[1]])}L${pt([Ga[0], Ga[1]])}Z`,
      color: elevationColor(t),
      wallOpacity: 0.07 + t * 0.16,
    });
  }
  segments.sort((u, v) => u.depth - v.depth);

  const ground = p.pts.map((q, i) => `${i ? "L" : "M"}${pt(proj(q.x, q.y, 0))}`).join("") + "Z";
  const s0 = p.pts[0];
  const A = proj(s0.x + s0.nx * ribbon * 2.4, s0.y + s0.ny * ribbon * 2.4, s0.h);
  const B = proj(s0.x - s0.nx * ribbon * 2.4, s0.y - s0.ny * ribbon * 2.4, s0.h);
  const corners = p.corners.map(({ i, label }) => {
    const q = p.pts[i];
    const v = proj(q.x, q.y, q.h);
    return { label, x: r1(v[0]), y: r1(v[1] - 18) };
  });

  return {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    segments: segments.map(({ depth, ...rest }) => rest),
    ground,
    start: [r1(A[0]), r1(A[1]), r1(B[0]), r1(B[1])],
    corners,
  };
}

/** Elevation profile: SVG paths for distance (x) vs height (y). */
export function buildProfile(p: Prepared3D, W: number, H: number, padL = 44, padB = 22, padT = 18) {
  const X = (d: number) => padL + (d / p.length) * (W - padL);
  const span = p.zMax - p.zMin || 1;
  const Y = (z: number) => padT + (1 - (z - p.zMin) / span) * (H - padT - padB);
  const line = p.pts.map((q, i) => `${i ? "L" : "M"}${r1(X(q.d))} ${r1(Y(q.z))}`).join("") + `L${W} ${r1(Y(p.pts[0].z))}`;
  const area = `${line}L${W} ${H - padB}L${padL} ${H - padB}Z`;
  const corners = p.corners.map(({ i, label }) => ({ label, x: r1(X(p.pts[i].d)), y: r1(Y(p.pts[i].z) - 8) }));
  return { line, area, corners, yTop: padT, yBottom: H - padB };
}
