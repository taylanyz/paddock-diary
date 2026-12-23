/* The poster scenes without their tracks, for the pit wall backdrop.
   Most themes only need the track gone. Where the track itself was the figure, it gets another line to follow
   (a branch, a dragon, a necklace) or a few new drawings. Everything is in card units: 396 wide, about 620 high. */
import { TAU, rnd, kit, lin, rad, fig } from "@/features/circuit-posters/art/kit";

/** A smooth closed line through the points. */
const curve = (p) =>
  p.flatMap((b, i) => {
    const n = p.length, a = p[(i + n - 1) % n], c = p[(i + 1) % n], d = p[(i + 2) % n];
    return Array.from({ length: 14 }, (_, k) => {
      const t = k / 14;
      return [0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3));
    });
  });
const dot = (x, y) => Array.from({ length: 8 }, () => [x, y]);
const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const poly = (g, p, c) => { g.fillStyle = c; g.beginPath(); p.forEach((a) => g.lineTo(...a)); g.closePath(); g.fill(); };
const circ = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const shape = (g, d, c) => { g.fillStyle = c; g.fill(new Path2D(d)); };

/* ── Suzuka ── */
const fuji = (q) => {
  const S = 292;
  shape(q, `M60 ${S}Q150 ${S - 40} 192 ${S - 112}Q204 ${S - 118} 218 ${S - 112}Q262 ${S - 40} 350 ${S}Z`, lin(q, 0, S - 116, 0, S, [[0, "#8f86bd"], [0.75, "#b9a3cf"], [1, "rgba(200,170,210,0)"]]));
  shape(q, `M192 ${S - 112}Q204 ${S - 118} 218 ${S - 112}Q229 ${S - 91} 240 ${S - 76}L228 ${S - 82}L219 ${S - 70}L207 ${S - 84}L196 ${S - 68}L186 ${S - 82}L170 ${S - 76}Q183 ${S - 93} 192 ${S - 112}Z`, "#fffafc");
  /* torii standing in the water */
  const x = 122, y = 304;
  for (const [a, c] of [[1.5, "rgba(120,40,90,.35)"], [0, "#c81e4c"]]) {
    box(q, x - 24 + a, y - 58, 6, 58, c);
    box(q, x + 18 + a, y - 58, 6, 58, c);
    box(q, x - 32 + a, y - 48, 64, 5, c);
    box(q, x - 3 + a, y - 58, 6, 11, c);
    shape(q, `M${x - 42 + a} ${y - 70}Q${x + a} ${y - 61} ${x + 42 + a} ${y - 70}L${x + 38 + a} ${y - 57}Q${x + a} ${y - 53} ${x - 38 + a} ${y - 57}Z`, c);
  }
  shape(q, `M${x - 44} ${y - 73}Q${x} ${y - 63} ${x + 44} ${y - 73}L${x + 43} ${y - 68}Q${x} ${y - 59} ${x - 43} ${y - 68}Z`, "#4a1230");
};

/* ── Shanghai ── */
const pudong = (q) => {
  const B = 312, c = "#5f0710", l = "#ffcf6b";
  for (let i = 0; i < 26; i++) box(q, i * 16 - 6, B - 18 - 34 * rnd(i, 4), 15, 60, i % 2 ? "#8a0b17" : "#7d0914");
  /* pearl tower */
  const x = 104;
  poly(q, [[x - 20, B], [x - 5, B - 52], [x + 5, B - 52], [x + 20, B]], c);
  box(q, x - 4, B - 128, 8, 90, c);
  box(q, x - 1.3, B - 168, 2.6, 46, c);
  for (const [y, r] of [[46, 17], [108, 11.5], [132, 5]]) { circ(q, x, B - y, r, "#a5121f"); for (let k = -3; k < 4; k++) circ(q, x + (k * r) / 4, B - y, 0.9, l); }
  /* the bottle opener, the twisted tower, the pagoda-like one */
  poly(q, [[280, B], [284, B - 132], [290, B - 146], [306, B - 146], [312, B - 132], [316, B]], c);
  poly(q, [[291, B - 139], [305, B - 139], [303, B - 126], [293, B - 126]], "#d92530");
  shape(q, `M326 ${B}Q336 ${B - 90} 330 ${B - 168}Q340 ${B - 178} 350 ${B - 172}Q352 ${B - 80} 366 ${B}Z`, "#4d050c");
  for (let k = 0; k < 7; k++) poly(q, [[248 - k, B - k * 15], [274 + k * 0, B - k * 15], [271 - k, B - 14 - k * 15], [251, B - 14 - k * 15]], c);
  box(q, 260, B - 124, 2, 24, c);
  for (let i = 0; i < 90; i++) { const X = [284, 332, 250][i % 3] + rnd(i, 1) * [28, 20, 20][i % 3]; box(q, X, B - 8 - rnd(i, 2) * [112, 145, 90][i % 3], 1.8, 1.8, "rgba(255,207,107,.7)"); }
};

/* ── Monaco: gold thread on velvet ── */
const casino = (q) => {
  const B = 312, c = "#a97a3a", d = "#7c4a2c", l = "#ffe3a0", x = 225;
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 18; i++) {
      const X = i * 24 - 12 + r * 8, m = Math.abs(X - x) / 170, H = 26 + (2 - r) * 17 + 34 * m * rnd(i, r);
      box(q, X, B - H, 21, H, ["#5e1f2c", "#6f2c30", "#7d3a33"][r]);
      for (let k = 0; k < 6; k++) if (rnd(i * 7 + k, r) > 0.5) box(q, X + 4 + (k % 3) * 5.4, B - H + 6 + (k >> 1) * 8, 2, 3, "rgba(255,227,160,.6)");
    }
  box(q, x - 74, B - 44, 148, 44, c);
  box(q, x - 78, B - 47, 156, 4, l);
  for (const s of [-1, 1]) {
    box(q, x + s * 44 - 11, B - 76, 22, 34, c);
    shape(q, `M${x + s * 44 - 13} ${B - 76}Q${x + s * 44} ${B - 104} ${x + s * 44 + 13} ${B - 76}Z`, "#2f7a72");
    box(q, x + s * 44 - 0.8, B - 104, 1.6, 14, l);
    box(q, x + s * 44 - 4, B - 68, 8, 18, d);
  }
  shape(q, `M${x - 24} ${B - 47}Q${x} ${B - 76} ${x + 24} ${B - 47}Z`, c);
  circ(q, x, B - 55, 5, l);
  for (let i = -5; i < 6; i++) shape(q, `M${x + i * 13 - 4} ${B - 6}V${B - 27}Q${x + i * 13} ${B - 35} ${x + i * 13 + 4} ${B - 27}V${B - 6}Z`, Math.abs(i) < 2 ? l : d);
};

/* ── Red Bull Ring: the valley in ink ── */
const alps = ({ g }) => {
  const B = 318, ink = "#1b1512";
  shape(g, `M-10 ${B}L30 262L58 280L96 244L132 282L160 262L196 290L236 256L268 284L306 238L344 276L372 256L410 290V${B}Z`, "#d9c7a0");
  for (const [x, y] of [[96, 244], [306, 238], [236, 256], [30, 262]]) poly(g, [[x, y], [x + 13, y + 13], [x + 5, y + 11], [x, y + 18], [x - 6, y + 11], [x - 12, y + 13]], "#fffdf6");
  shape(g, `M-10 ${B}V292Q60 276 130 294T270 290T410 294V${B}Z`, "#8aa05a");
  for (let i = 0; i < 26; i++) { const x = rnd(i, 1) * 396, y = 296 + rnd(i, 2) * 14, s = 7 + rnd(i, 3) * 6; if (Math.abs(x - 176) < 26 || Math.abs(x - 268) < 24) continue; for (const k of [0, 1, 2]) poly(g, [[x, y - s * (2 - k * 0.45)], [x + s * (0.35 + k * 0.13), y - s * (1.1 - k * 0.5)], [x - s * (0.35 + k * 0.13), y - s * (1.1 - k * 0.5)]], "#3e5a34"); }
  /* church */
  box(g, 168, 286, 24, 14, "#fffdf6"); poly(g, [[165, 287], [180, 277], [195, 287]], "#c8102e"); box(g, 160, 272, 9, 28, "#fffdf6"); poly(g, [[158, 273], [164.5, 252], [171, 273]], ink); box(g, 163, 279, 3, 5, ink);
  /* a cow with her bell */
  g.save(); g.translate(262, 304); g.scale(1.15, 1.15);
  shape(g, "M-14-13H8Q12-13 12-9V-4H9V4H6V-3H-9V4H-12V-3Q-15-6-14-13Z", "#fffdf6"); shape(g, "M10-16L20-13L19-7L13-6L8-10Z", "#fffdf6");
  shape(g, "M-9-13H-1Q-2-6-7-6T-9-13ZM4-12H9V-6Q5-6 4-12Z", ink); circ(g, 16, -12, 0.9, ink); shape(g, "M17-9H21V-6H17Z", "#e79a8c"); circ(g, 12, -4, 2, "#d99a1c");
  g.restore();
};

/* ── Hungaroring: Budapest at night, with cubes ── */
const CL = ["#e8332c", "#ffd21f", "#1e9e57", "#1f63d6", "#ff8a1c", "#f5f5f0"];
const cube = (g, x, y, s, id, rot = 0) => {
  g.save(); g.translate(x, y); g.rotate(rot);
  const c = 0.866, faces = [[[c, 0.5], [-c, 0.5], [0, -1], 0], [[c, -0.5], [0, 1], [-c, 0], 0.08], [[-c, -0.5], [0, 1], [c, 0], 0.3]];
  faces.forEach(([u, v, o, sh], f) => {
    g.save();
    /* top starts at the far corner; the two sides hang from the middle of the front edge */
    if (f === 0) g.transform(u[0] * s, u[1] * s, v[0] * s, v[1] * s, o[0], -s);
    else if (f === 1) g.transform(c * s, -0.5 * s, 0, s, 0, 0);
    else g.transform(-c * s, -0.5 * s, 0, s, 0, 0);
    box(g, 0, 0, 1, 1, "#0b0c12");
    for (let i = 0; i < 9; i++) { g.fillStyle = CL[Math.floor(rnd(i + f * 9, id) * 6)]; g.beginPath(); g.roundRect((i % 3) / 3 + 0.025, Math.floor(i / 3) / 3 + 0.025, 0.283, 0.283, 0.05); g.fill(); }
    if (sh) box(g, 0, 0, 1, 1, `rgba(0,0,20,${sh})`);
    g.restore();
  });
  g.restore();
};
const budapest = (o) => {
  const K = kit(o, 60), { g, h, t } = K, B = 268;
  box(g, 0, 0, 396, h, lin(g, 0, 40, 0, B, [[0, "#12132e"], [0.55, "#33306b"], [1, "#8a4f86"]]));
  for (let i = 0; i < 70; i++) circ(g, rnd(i, 1) * 396, rnd(i, 2) * 200, 0.4 + rnd(i, 3) * 0.7, "rgba(255,255,255,.7)");
  shape(g, `M0 ${B}V236Q60 214 120 236T260 232T396 214V${B}Z`, "#2a2556");
  const a = "#e9b563", s = "#b97b3b", r = "#7c3b3a", l = "#fff0b8", x = 226;
  const spire = (X, y, w, H) => { box(g, X - w / 2, y - H * 0.5, w, H * 0.5, a); poly(g, [[X - w * 0.7, y - H * 0.5], [X, y - H], [X + w * 0.7, y - H * 0.5]], r); };
  /* parliament */
  for (const d of [-1, 1]) { for (let k = 0; k < 6; k++) spire(x + d * (34 + k * 15), B - 36, 3.4, 22); spire(x + d * 28, B - 36, 7, 52); spire(x + d * 116, B - 32, 6, 34); }
  poly(g, [[x - 118, B - 34], [x - 110, B - 46], [x + 110, B - 46], [x + 118, B - 34]], r);
  box(g, x - 120, B - 34, 240, 34, a);
  for (let i = 0; i < 39; i++) { shape(g, `M${x - 116 + i * 6} ${B - 4}V${B - 13}q1.700-4 3.400 0V${B - 4}Z`, s); shape(g, `M${x - 116 + i * 6} ${B - 18}V${B - 27}q1.700-4 3.400 0V${B - 18}Z`, i % 3 ? l : s); }
  box(g, x - 22, B - 62, 44, 62, a);
  for (let i = 0; i < 7; i++) box(g, x - 19 + i * 5.8, B - 58, 2.6, 16, i % 2 ? l : s);
  shape(g, `M${x - 22} ${B - 62}Q${x - 20} ${B - 100} ${x} ${B - 102}Q${x + 20} ${B - 100} ${x + 22} ${B - 62}Z`, r);
  for (const k of [-12, -4, 4, 12]) { g.strokeStyle = "rgba(255,210,150,.55)"; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x + k * 1.6, B - 62); g.quadraticCurveTo(x + k * 1.3, B - 90, x, B - 102); g.stroke(); }
  spire(x, B - 100, 4, 30);
  /* Danube */
  box(g, 0, B, 396, h - B, lin(g, 0, B, 0, B + 60, [[0, "#6b4478"], [0.4, "#2a2556"], [1, "#12132e"]]));
  for (let i = 0; i < 120; i++) { const X = x - 125 + rnd(i, 5) * 250; box(g, X + Math.sin(t / 14 + i) * 3, B + 2 + rnd(i, 6) ** 1.5 * 46, 4 + 12 * rnd(i, 7), 1.1, `rgba(255,208,120,${0.6 - 0.45 * rnd(i, 6)})`); }
  const b = t ? Math.sin(t / 16) * 3 : 0;
  cube(g, 108, 196 + b, 32, 3, -0.1); cube(g, 346, 178 - b, 24, 8, 0.14); cube(g, 168, 292 + b * 0.6, 17, 12, 0.2); cube(g, 296, 294 - b * 0.5, 13, 5, -0.25);
};

/* ── Mexico City: a sugar skull in the heart of the stone ── */
const calavera = ({ g, h, t }) => {
  const cx = 198, cy = h * 0.345 - 2, C = "#fff3dc";
  const flower = (x, y, r, c, m, n = 8) => { for (let k = 0; k < n; k++) circ(g, x + Math.cos((k * TAU) / n) * r, y + Math.sin((k * TAU) / n) * r, r * 0.46, c); circ(g, x, y, r * 0.8, m); };
  shape(g, `M${cx - 40} ${cy - 8}C${cx - 42} ${cy - 62} ${cx + 42} ${cy - 62} ${cx + 40} ${cy - 8}C${cx + 40} ${cy + 10} ${cx + 28} ${cy + 16} ${cx + 25} ${cy + 24}L${cx + 22} ${cy + 46}Q${cx} ${cy + 58} ${cx - 22} ${cy + 46}L${cx - 25} ${cy + 24}C${cx - 28} ${cy + 16} ${cx - 40} ${cy + 10} ${cx - 40} ${cy - 8}Z`, C);
  for (const s of [-1, 1]) { flower(cx + s * 17, cy - 2, 12, s < 0 ? "#2fd0c0" : "#ff6a3c", "#140a18"); circ(g, cx + s * 17, cy - 2, 3 + (t ? Math.sin(t / 8) : 0), "#ffd75a"); for (let k = 0; k < 4; k++) circ(g, cx + s * (28 - k * 2), cy + 17 + k * 5, 1.5, "#e0447f"); }
  shape(g, `M${cx} ${cy + 9}C${cx - 9} ${cy + 20} ${cx - 5} ${cy + 24} ${cx} ${cy + 19}C${cx + 5} ${cy + 24} ${cx + 9} ${cy + 20} ${cx} ${cy + 9}Z`, "#140a18");
  g.strokeStyle = "#140a18"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx - 20, cy + 35); g.quadraticCurveTo(cx, cy + 42, cx + 20, cy + 35); for (let k = -3; k < 4; k++) { g.moveTo(cx + k * 5.6, cy + 31.5); g.lineTo(cx + k * 5.6, cy + 45); } g.stroke();
  flower(cx, cy - 32, 7, "#ffa41c", "#e0447f"); for (const s of [-1, 1]) { shape(g, `M${cx + s * 10} ${cy - 31}q${s * 9}-10 ${s * 17} 1q${s * -9} 6 ${s * -17}-1Z`, "#1f9a72"); circ(g, cx + s * 30, cy - 24, 1.8, "#e0447f"); }
};
const cactus = (q) => {
  const B = 312, c = "#0b5a52", d = "#0f7a6c";
  const saguaro = (x, H, w) => {
    q.strokeStyle = c; q.lineCap = "round"; q.lineWidth = w; q.beginPath(); q.moveTo(x, B); q.lineTo(x, B - H); q.stroke(); q.lineWidth = w * 0.72;
    for (const [s, y, u] of [[-1, 0.42, 0.34], [1, 0.55, 0.3]]) { q.beginPath(); q.moveTo(x, B - H * y); q.lineTo(x + s * w * 1.1, B - H * y); q.quadraticCurveTo(x + s * w * 1.7, B - H * y, x + s * w * 1.7, B - H * (y + 0.12)); q.lineTo(x + s * w * 1.7, B - H * (y + u)); q.stroke(); }
    q.strokeStyle = d; q.lineWidth = 1.4; for (const k of [-0.25, 0.05, 0.3]) { q.beginPath(); q.moveTo(x + k * w, B); q.lineTo(x + k * w, B - H); q.stroke(); } circ(q, x, B - H - w * 0.5, 4, "#e0447f");
  };
  saguaro(364, 112, 15); saguaro(76, 78, 11);
};

/* ── Melbourne ── */
const roo = ({ g, h, t }) => {
  const hop = (k) => (t ? Math.abs(Math.sin(t / 7 + k)) * 12 : 0);
  fig(g, "kangaroo", 198, 172, 158, "#141414");
  for (const [x, y, s, f, k] of [[340, 262, 74, 1, 0], [74, 274, 52, -1, 1], [376, 280, 40, 1, 2]]) { g.fillStyle = "rgba(60,15,5,.35)"; g.beginPath(); g.ellipse(x, y + s * 0.47, s * 0.35, 3, 0, 0, TAU); g.fill(); fig(g, "kangaroo", x, y - hop(k), s, "#4a130a", 0, f); }
  void h;
};

const LEAF = [[0, -72], [15, -44], [33, -53], [27, -15], [47, -35], [52, -21], [78, -25], [67, 2], [76, 9], [38, 38], [42, 52], [6, 45], [6, 74], [-6, 74], [-6, 45], [-42, 52], [-38, 38], [-76, 9], [-67, 2], [-78, -25], [-52, -21], [-47, -35], [-27, -15], [-33, -53], [-15, -44]];

export const SAHNE = {
  albert_park: { line: dot(-900, 0), front: roo },
  suzuka: { line: curve([[-60, 178], [30, 200], [110, 186], [180, 206], [250, 184], [330, 200], [440, 176], [452, 138], [360, 150], [270, 134], [180, 150], [80, 134], [-50, 146]]), back: ["safak", fuji] },
  shanghai: { line: curve([[238, 212], [196, 250], [148, 226], [112, 262], [78, 232], [92, 186], [140, 178], [186, 200], [232, 166], [284, 180], [330, 160], [366, 194], [352, 238], [300, 246]]), back: ["bulut", pudong] },
  villeneuve: { line: LEAF.flatMap(([x, y], i) => { const [a, b] = LEAF[(i + 1) % LEAF.length]; return [0, 0.33, 0.66].map((k) => [222 + (x + (a - x) * k) * 1.06, 221 + (y + (b - y) * k) * 0.98]); }),
    front: ({ g }) => { for (const [x, y, s, r, c] of [[92, 178, 66, -0.3, "#d3222a"], [356, 172, 54, 0.4, "#e8541c"], [104, 268, 44, 0.8, "#f08a1c"], [340, 276, 40, -0.6, "#c21820"]]) { fig(g, "maple-leaf", x + 2.5, y + 4, s, "rgba(70,100,145,.35)", r); fig(g, "maple-leaf", x, y, s, c, r); } } },
  monaco: { line: curve([[96, 30], [104, 130], [150, 188], [225, 208], [300, 188], [346, 130], [354, 30], [225, 20]]), pj: [225, 208], back: ["kadife", casino] },
  portimao: { line: curve([[92, 206], [120, 172], [180, 160], [240, 164], [300, 158], [340, 186], [336, 222], [280, 244], [210, 236], [140, 246]]) },
  red_bull_ring: { line: curve([[-50, 172], [40, 160], [130, 186], [230, 158], [330, 184], [440, 164], [456, 214], [350, 236], [250, 210], [150, 238], [50, 212], [-60, 232]]), front: alps },
  hungaroring: { full: budapest },
  rodriguez: { line: dot(-900, 0), back: ["zemin", cactus], front: calavera },
  /* the lion's jet falls into the bay; Austin's strap goes up behind the board */
  marina_bay: { line: dot(136, 296) },
  americas: { line: dot(118, 40) },
};

/** The theme with its track gone or redrawn. */
export function trackless(id, th) {
  const s = SAHNE[id];
  const [x, y, w, hh] = th.box ?? [0.1, 0.2, 0.8, 0.32];
  if (!s) return { ...th, box: [x - 20, y, w, hh] };
  return {
    ...th,
    full(o) {
      if (s.full) return s.full(o);
      const u = o.W / 396;
      const P = s.line.map(([a, b], i) => ({ x: a * u, g: b * u, t: b * u, d: 0, m: 30 + 30 * Math.sin(i / 9) }));
      const p = { ...o, P, ...(s.pj && { pj: () => ({ x: s.pj[0] * u, y: s.pj[1] * u }) }) };
      const draw = () => { o.g.save(); th.full(p); o.g.restore(); };
      draw();
      if (s.back) {
        /* paint into the theme's own cached backdrop once, then draw again over it */
        const fresh = Object.entries(o.a._l).filter(([k, L]) => k.startsWith(s.back[0]) && !L._ek);
        for (const [, L] of fresh) { L._ek = 1; const q = L.getContext("2d"); q.save(); s.back[1](q); q.restore(); }
        if (fresh.length) draw();
      }
      if (s.front) { o.g.save(); s.front(kit(p, 60)); o.g.restore(); }
    },
  };
}
