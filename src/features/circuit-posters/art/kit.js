/* Shared drawing kit for the poster themes; everything after `kit()` works on a 396-wide card. */
import FIG from "./figures.json";

export const TAU = Math.PI * 2;
export const rnd = (a, b = 0) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/* Static layers are painted once per card size. */
export const layer = (o, key, w, h, fn) => {
  const id = key + w + "x" + h,
    s = (o.a._l ??= {});
  if (!s[id]) {
    const v = document.createElement("canvas");
    v.width = w;
    v.height = h;
    fn(v.getContext("2d", { willReadFrequently: true }));
    s[id] = v;
  }
  return s[id];
};
/* Track as n evenly spaced points with unit tangents. */
export const even = (P, n) => {
  const q = P.map((p) => [p.x, p.t]),
    L = [0];
  for (let i = 0; i < q.length; i++) {
    const b = q[(i + 1) % q.length];
    L.push(L[i] + Math.hypot(b[0] - q[i][0], b[1] - q[i][1]));
  }
  const T = L[q.length],
    E = [];
  let i = 0;
  for (let k = 0; k < n; k++) {
    const d = (k * T) / n;
    while (L[i + 1] < d) i++;
    const f = (d - L[i]) / (L[i + 1] - L[i] || 1),
      a = q[i],
      b = q[(i + 1) % q.length];
    E.push({ x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, m: P[i].m, i });
  }
  E.forEach((e, k) => {
    const a = E[(k + n - 2) % n],
      b = E[(k + 2) % n],
      l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    e.tx = (b.x - a.x) / l;
    e.ty = (b.y - a.y) / l;
  });
  E.len = T;
  return E;
};
export const near = (E, x, y) => {
  let d = 1e9,
    e;
  for (const p of E) {
    const q = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (q < d) {
      d = q;
      e = p;
    }
  }
  return [Math.sqrt(d), e];
};
export const pick = (l, v) => l[Math.min(l.length - 1, Math.floor(v * l.length))];
/* Shared drawing kit. Everything below works on a 396-wide card. */
export const kit = (o, n = 400) => {
  const u = o.W / 396,
    g = o.g,
    h = o.H / u,
    E = even(o.P, n).map((e) => ({ ...e, x: e.x / u, y: e.y / u }));
  E.len = E.reduce((s, e, i) => s + Math.hypot(E[(i + 1) % n].x - e.x, E[(i + 1) % n].y - e.y), 0);
  g.scale(u, u);
  return {
    o,
    g,
    h,
    E,
    n,
    t: o.t,
    c: o.c,
    pj: (x, y) => {
      const p = o.pj(x, y);
      return { x: p.x / u, y: p.y / u };
    },
  };
};
export const paint = (K, key, fn) => {
  const d = K.g.getTransform().a,
    L = layer(K.o, key, Math.round(396 * d), Math.round(K.h * d), (q) => {
      q.scale(d, d);
      fn(q);
    });
  K.g.drawImage(L, 0, 0, 396, K.h);
};
export const trace = (g, E) => {
  g.beginPath();
  E.forEach((e, i) => (i ? g.lineTo(e.x, e.y) : g.moveTo(e.x, e.y)));
  g.closePath();
};
export const rope = (g, E, w, col, dash) => {
  g.save();
  g.lineJoin = g.lineCap = "round";
  g.lineWidth = w;
  g.strokeStyle = col;
  if (dash) g.setLineDash(dash);
  trace(g, E);
  g.stroke();
  g.restore();
};
export const lin = (g, x0, y0, x1, y1, s) => {
  const q = g.createLinearGradient(x0, y0, x1, y1);
  s.forEach(([a, b]) => q.addColorStop(a, b));
  return q;
};
export const rad = (g, x, y, r0, r1, s) => {
  const q = g.createRadialGradient(x, y, r0, x, y, r1);
  s.forEach(([a, b]) => q.addColorStop(a, b));
  return q;
};
export const fig = (g, n, x, y, w, fill, rot = 0, flip = 1) => {
  const f = FIG[n],
    k = w / f.s;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(k * flip, f.y ? -k : k);
  g.translate(-f.s / 2, f.y ? -f.s * 0.38 : -f.s / 2);
  g.fillStyle = fill;
  for (const [d, e] of f.p) g.fill(new Path2D(d), e ? "evenodd" : "nonzero");
  g.restore();
};
export const outward = (E) => {
  const cx = E.reduce((s, e) => s + e.x, 0) / E.length,
    cy = E.reduce((s, e) => s + e.y, 0) / E.length;
  return (e) => {
    const s = (e.x - cx) * -e.ty + (e.y - cy) * e.tx > 0 ? 1 : -1;
    return [-e.ty * s, e.tx * s];
  };
};
export const smooth = (v) => {
  v = Math.max(0, Math.min(1, v));
  return v * v * (3 - 2 * v);
};
