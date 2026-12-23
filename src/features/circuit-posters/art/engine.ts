/**
 * The drawing side every poster shares: the track in relief, the real sky at the
 * start of the race, and small colour helpers for the themes.
 */
import type { CardPoint, PosterCircuit, PosterElement, Theme } from "../types";
import { palette } from "./palette";

type Ctx = CanvasRenderingContext2D;
type Rgb = number[];

/* ── Colours and text ── */

export const rgb = (hex: string): Rgb =>
  hex.length === 4
    ? [1, 2, 3].map((i) => parseInt(hex[i] + hex[i], 16))
    : [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const mix = (a: Rgb, b: Rgb, t: number): Rgb => a.map((v, i) => v + (b[i] - v) * t);
export const css = (q: Rgb, alpha = 1) => `rgba(${q.map((v) => v | 0)},${alpha})`;
export const comma = (n: number, digits: number) => n.toFixed(digits).replace(".", ",");

/** Height difference in metres. */
export const diff = (c: PosterCircuit) => {
  if (!c.pts.length) return 0;
  const z = c.pts.map((p) => p[2]);
  return (Math.max(...z) - Math.min(...z)) / 10;
};

const escape = (s: string) => s.replace(/[&<>"]/g, (ch) => `&#${ch.charCodeAt(0)};`);
/** Driver photo on the team colour, for podiums a theme writes itself. */
export const pic = (t: { photo: string | null; color: string }) =>
  `<span class="pic" style="background:${escape(t.color)}">${t.photo ? `<img src="${escape(t.photo)}" alt="">` : ""}</span>`;

/* ── Sky ── */

/** Solar altitude in degrees at the start of the race (NOAA short form). */
export function sun(c: PosterCircuit) {
  const r = Math.PI / 180;
  const n = (Date.parse(c.at) - Date.UTC(2000, 0, 1, 12)) / 864e5;
  const L = 280.46 + 0.9856474 * n;
  const g = (357.528 + 0.9856003 * n) * r;
  const l = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * r;
  const e = 23.439 * r;
  const dec = Math.asin(Math.sin(e) * Math.sin(l));
  const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)) / r;
  const H = (280.46062 + 360.98564737 * n + c.lng - ra) * r;
  const p = c.lat * r;
  return Math.asin(Math.sin(p) * Math.sin(dec) + Math.cos(p) * Math.cos(dec) * Math.cos(H)) / r;
}

/** Real moon phase, 0..1. A new moon is drawn as a thin crescent so it can still be seen. */
const phase = (c: PosterCircuit) => {
  const a = ((((Date.parse(c.at) - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853) % 1) + 1) % 1;
  return a < 0.5 ? Math.max(a, 0.13) : Math.min(a, 0.87);
};

const CRATERS = [
  [-0.34, -0.3, 0.24], [0.2, -0.46, 0.15], [0.38, 0.02, 0.2], [-0.08, 0.2, 0.17], [-0.52, 0.26, 0.13],
  [0.26, 0.5, 0.16], [0.68, -0.28, 0.1], [-0.2, 0.66, 0.1], [0.02, -0.1, 0.08],
];

export function moon(g: Ctx, x: number, y: number, r: number, c: PosterCircuit) {
  const f = phase(c);
  const waxing = f < 0.5;
  const k = Math.cos(2 * Math.PI * f);
  g.save();
  const halo = g.createRadialGradient(x, y, r, x, y, r * 2.6);
  halo.addColorStop(0, "rgba(226,232,255,.34)");
  halo.addColorStop(1, "rgba(226,232,255,0)");
  g.fillStyle = halo;
  g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  g.translate(x, y);
  g.rotate(-0.38);
  g.beginPath();
  g.arc(0, 0, r, 0, 7);
  g.fillStyle = "#39405f";
  g.fill();
  g.beginPath();
  g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, !waxing);
  g.ellipse(0, 0, r * Math.abs(k), r, 0, Math.PI / 2, -Math.PI / 2, waxing ? k > 0 : k < 0);
  g.closePath();
  g.clip();
  const light = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r * 1.1);
  light.addColorStop(0, "#fffdf0");
  light.addColorStop(1, "#d9d3bd");
  g.fillStyle = light;
  g.fillRect(-r, -r, 2 * r, 2 * r);
  for (const [a, b, z] of CRATERS) {
    g.fillStyle = "rgba(150,143,122,.5)";
    g.beginPath();
    g.arc(a * r, b * r, z * r, 0, 7);
    g.fill();
    g.strokeStyle = "rgba(255,255,250,.7)";
    g.lineWidth = r * 0.045;
    g.beginPath();
    g.arc(a * r, b * r, z * r, 0.5, 2.3);
    g.stroke();
  }
  g.restore();
}

/** A poster sun: disc plus alternating long and short rays. */
export function sunDisc(g: Ctx, x: number, y: number, r: number, dusk: boolean) {
  const [a, b, ray] = dusk ? ["#ffe08a", "#ff7a2e", "#ffa14a"] : ["#fff0a0", "#ffb400", "#ffd23c"];
  const halo = g.createRadialGradient(x, y, r, x, y, r * 3.2);
  halo.addColorStop(0, dusk ? "rgba(255,150,70,.5)" : "rgba(255,226,120,.5)");
  halo.addColorStop(1, "rgba(255,210,120,0)");
  g.save();
  g.fillStyle = halo;
  g.fillRect(x - r * 3.3, y - r * 3.3, r * 6.6, r * 6.6);
  g.translate(x, y);
  g.fillStyle = ray;
  for (let i = 0; i < 16; i++) {
    g.save();
    g.rotate((i * Math.PI) / 8);
    g.beginPath();
    g.moveTo(-r * 0.17, -r * 1.2);
    g.lineTo(0, -r * (i % 2 ? 1.6 : 2));
    g.lineTo(r * 0.17, -r * 1.2);
    g.closePath();
    g.fill();
    g.restore();
  }
  const disc = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
  disc.addColorStop(0, a);
  disc.addColorStop(1, b);
  g.fillStyle = disc;
  g.beginPath();
  g.arc(0, 0, r, 0, 7);
  g.fill();
  g.restore();
}

export function stars(g: Ctx, W: number, h: number, c: PosterCircuit, n: number, fill: string) {
  const rnd = (v: number) => {
    const x = Math.sin(v * 127.1 + c.round * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  g.fillStyle = fill;
  for (let i = 0; i < n; i++) {
    const y = rnd(i + 0.5) * h;
    const size = i % 7 ? 1.6 : 2.6;
    g.globalAlpha = (1 - y / h) * (0.45 + ((i * 37) % 10) / 18);
    g.fillRect(rnd(i + 60) * W, y, size, size);
  }
  g.globalAlpha = 1;
}

/** Where the sun or moon goes. Its height follows the real altitude, left and right are layout only. */
export function sunAt(c: PosterCircuit, W: number, H: number) {
  const h = sun(c);
  const night = h < -3;
  return {
    night,
    dusk: !night && h < 12,
    x: W * 0.575,
    y: night ? H * 0.1 : H * (0.215 - 0.125 * Math.max(0, Math.min(1, h / 70))),
    r: W * (night ? 0.062 : 0.052),
  };
}

function skyFx(g: Ctx, W: number, H: number, c: PosterCircuit, ink: string) {
  const { night, dusk, x, y, r } = sunAt(c, W, H);
  const top = night ? [6, 9, 36] : dusk ? [62, 48, 120] : ink === "#fff" ? [20, 98, 178] : [126, 200, 242];
  const low = dusk ? [255, 128, 64] : top;
  const L = H * 0.36;
  const q = g.createLinearGradient(0, 0, 0, L);
  for (const [t, o] of [[0, 1], [0.3, 0.95], [0.55, 0.7], [0.8, 0.25], [1, 0]]) q.addColorStop(t, css(mix(top, low, t), o));
  g.fillStyle = q;
  g.fillRect(0, 0, W, H * 0.62);
  if (night) {
    stars(g, W, L * 0.85, c, 42, "#fff");
    moon(g, x, y, r, c);
  } else sunDisc(g, x, y, r, dusk);
}

/* ── Card ── */

/**
 * Draws one frame. `motion` is 0 at rest and grows by 24 a second: degrees of
 * rotation for the relief, a clock for the themes that draw the whole card.
 */
export function drawPoster(card: PosterElement, cv: HTMLCanvasElement, c: PosterCircuit, th: Theme, motion: number) {
  const dpr = Math.min(2, devicePixelRatio || 1);
  const W = cv.clientWidth;
  const H = cv.clientHeight;
  const g = cv.getContext("2d");
  if (!W || !g || c.pts.length < 3) return;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
  }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, W, H);

  // Fit the turned track into the theme's box.
  const box = th.box ?? [0.1, 0.2, 0.8, 0.32];
  const [bx, by, bw, bh] = [box[0] * W, box[1] * H, box[2] * W, box[3] * H];
  const X = c.pts.map((p) => p[0]);
  const Y = c.pts.map((p) => p[1]);
  const cx = (Math.min(...X) + Math.max(...X)) / 2;
  const cy = (Math.min(...Y) + Math.max(...Y)) / 2;
  const z0 = Math.min(...c.pts.map((p) => p[2]));
  const a = ((c.rot + (th.full ? 0 : motion)) * Math.PI) / 180;
  const cs = Math.cos(a);
  const sn = Math.sin(a);
  const R = Math.max(...c.pts.map((p) => Math.hypot(p[0] - cx, p[1] - cy)));
  const tilt = th.tilt ?? 0.55;
  const plinth = th.flat ? 0 : R * 0.09;
  let k = Math.min(bw / (2 * R), bh / (2 * R * tilt + (th.flat ? 0 : diff(c) * 80 * 0.84) + plinth));
  let ox = 0;
  if (th.fit) {
    const U = c.pts.map((q) => (q[0] - cx) * cs - (q[1] - cy) * sn);
    const V = c.pts.map((q) => (q[0] - cx) * sn + (q[1] - cy) * cs);
    const [u0, u1] = [Math.min(...U), Math.max(...U)];
    k = Math.min(bw / (u1 - u0), bh / ((Math.max(...V) - Math.min(...V)) * tilt));
    ox = (-(u0 + u1) / 2) * k;
  }
  const P: CardPoint[] = c.pts.map((q) => {
    const x = q[0] - cx;
    const y = q[1] - cy;
    const z = th.flat ? 0 : (q[2] - z0) * 8;
    const v = x * sn + y * cs;
    return {
      x: bx + bw / 2 + (x * cs - y * sn) * k + ox,
      g: -v * tilt * k,
      t: -v * tilt * k - (z + plinth) * 0.84 * k,
      d: v,
      m: (q[2] - z0) / 10,
    };
  });
  const lift = by + bh / 2 - (Math.max(...P.map((p) => p.g)) + Math.min(...P.map((p) => p.t))) / 2;
  for (const p of P) {
    p.g += lift;
    p.t += lift;
  }
  g.lineJoin = g.lineCap = "round";

  if (th.full) {
    /** Any point of the circuit's own frame (a corner, say) to the card. */
    const pj = (x: number, y: number) => ({
      x: bx + bw / 2 + ((x - cx) * cs - (y - cy) * sn) * k + ox,
      y: -((x - cx) * sn + (y - cy) * cs) * tilt * k + lift,
    });
    th.full({ g, W, H, P, t: motion, c, a: card, pj });
    return;
  }

  const { ground, ring, ink } = palette(c, th);
  const G = rgb(ground);
  const A = rgb(ring);
  const light = ink === "#fff";
  const foot = () => {
    g.beginPath();
    P.forEach((p, i) => (i ? g.lineTo(p.x, p.g) : g.moveTo(p.x, p.g)));
    g.closePath();
  };

  // Rings on the ground, then the card fades into its colour above and below them.
  const s = W * 0.105;
  const o = { g, W, H, P, foot, s, c, a: card, yaw: motion, ground };
  if (th.rings) th.rings(o);
  else
    for (let i = 5; i > 0; i--) {
      foot();
      g.lineWidth = s * i * 1.15;
      g.strokeStyle = css(i % 2 ? mix(G, A, ring === "#fff" ? 0.2 : 0.92 - 0.09 * i) : G);
      g.stroke();
    }
  const below = g.createLinearGradient(0, H * 0.48, 0, H * 0.68);
  below.addColorStop(0, css(G, 0));
  below.addColorStop(1, css(G, 0.96));
  g.fillStyle = below;
  g.fillRect(0, H * 0.48, W, H * 0.52);
  const above = g.createLinearGradient(0, 0, 0, H * 0.24);
  above.addColorStop(0, css(G, 0.92));
  above.addColorStop(0.5, css(G, 0.7));
  above.addColorStop(1, css(G, 0));
  g.fillStyle = above;
  g.fillRect(0, 0, W, H * 0.24);
  skyFx(g, W, H, c, ink);
  th.over?.(o);

  // The relief itself, far segments first.
  const col = th.wall ? rgb(th.wall) : light ? [250, 248, 243] : mix(A, [0, 0, 0], 0.1);
  const base = light ? mix(G, [0, 0, 0], 0.45) : mix(A, [0, 0, 0], 0.6);
  const edge = css(th.edge ? rgb(th.edge) : light ? [255, 255, 255] : A);
  P.map((p, i) => [p, P[(i + 1) % P.length]])
    .sort((p, q) => q[0].d + q[1].d - (p[0].d + p[1].d))
    .forEach(([p, q]) => {
      const wall = g.createLinearGradient(0, Math.min(p.t, q.t), 0, Math.max(p.g, q.g));
      const shade = 0.6 + (0.4 * Math.abs(q.x - p.x)) / (Math.hypot(q.x - p.x, (q.g - p.g) / tilt) || 1);
      const lit = col.map((v) => v * shade);
      wall.addColorStop(0, css(lit));
      wall.addColorStop(1, css(mix(base, lit, 0.1)));
      g.fillStyle = g.strokeStyle = wall;
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(p.x, p.t);
      g.lineTo(q.x, q.t);
      g.lineTo(q.x, q.g);
      g.lineTo(p.x, p.g);
      g.closePath();
      g.fill();
      g.stroke();
      g.strokeStyle = edge;
      g.lineWidth = 3.6;
      g.beginPath();
      g.moveTo(p.x, p.t);
      g.lineTo(q.x, q.t);
      g.stroke();
    });
}
