/* Small shapes shared by the newer posters. */
import { TAU, rad, rnd } from "./kit";

const circ = (g, x, y, r, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, Math.max(0, r), 0, TAU);
    g.fill();
  },
  ell = (g, x, y, a, b, c, rot = 0) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, a, b, rot, 0, TAU);
    g.fill();
  },
  poly = (g, p, c) => {
    g.fillStyle = c;
    g.beginPath();
    p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
    g.closePath();
    g.fill();
  };
const line = (g, p, w, c) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = g.lineJoin = "round";
  g.beginPath();
  p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
  g.stroke();
};
const path = (g, d, fill, stroke, w = 1) => {
  const p = new Path2D(d);
  if (fill) {
    g.fillStyle = fill;
    g.fill(p);
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = w;
    g.lineCap = g.lineJoin = "round";
    g.stroke(p);
  }
};
const at = (g, x, y, k, rot, fn) => {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(k, Math.abs(k));
  fn(g);
  g.restore();
};
const glow = (g, x, y, r, c0, c1) => {
  g.fillStyle = rad(g, x, y, 0, r, [
    [0, c0],
    [1, c1],
  ]);
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
};
const bb = (E) => {
  const X = E.map((e) => e.x),
    Y = E.map((e) => e.y),
    x = Math.min(...X),
    y = Math.min(...Y);
  return { x, y, w: Math.max(...X) - x, h: Math.max(...Y) - y };
};
/* The kit's evenly spaced lap again, with n points (beads, fish, stitches). */
const walk = (E, n) => Array.from({ length: n }, (_, i) => E[Math.round((i * E.length) / n) % E.length]);
const starry = (q, n, H, seed = 0) => {
  for (let i = 0; i < n; i++) {
    const y = rnd(i, seed + 1) * H;
    q.globalAlpha = (1 - (y / H) * 0.8) * (0.35 + 0.65 * rnd(i, seed + 2));
    circ(q, rnd(i, seed) * 396, y, i % 9 ? 0.7 : 1.4, "#fff");
  }
  q.globalAlpha = 1;
};

export { circ, ell, poly, line, path, at, glow, bb, walk, starry };
