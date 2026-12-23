/* Three new ideas for the Interlagos poster. Card units: 396 wide, 620 high.
   The big lettering is painted on the canvas; the real heading stays in the page, transparent (class boyali). */
import { TAU, rnd, kit, paint, rope, near, lin, rad } from "@/features/circuit-posters/art/kit";

const circ = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const ell = (g, x, y, a, b, r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
const poly = (g, p, c) => { g.fillStyle = c; g.beginPath(); p.forEach((a) => g.lineTo(...a)); g.closePath(); g.fill(); };
const path = (g, d, fill, line, w = 1) => {
  const p = new Path2D(d);
  if (fill) { g.fillStyle = fill; g.fill(p); }
  if (line) { g.strokeStyle = line; g.lineWidth = w; g.lineJoin = g.lineCap = "round"; g.stroke(p); }
};
const at = (g, x, y, s, r, fn) => { g.save(); g.translate(x, y); g.rotate(r); if (Array.isArray(s)) g.scale(...s); else g.scale(s, s); fn(g); g.restore(); };

/* ── Shared figures ── */
/** Faces left; the origin is the middle of the head. */
const toucan = (g, ink, open = 0) => {
  path(g, "M-14 16C-20 60 0 104 40 124L58 176L74 172L70 118C76 60 44-6 10-22Z", "#17131f", ink, 5);
  path(g, "M22 40C46 56 62 86 64 116C40 110 20 82 22 40Z", "#2a2440");
  path(g, "M-18 8C-22 40-8 62 12 62C24 50 24 22 12 4Z", "#fff6df");
  path(g, "M-8 62C0 70 10 70 14 60L10 54Z", "#ff3d5a");
  circ(g, 0, 0, 27, "#17131f");
  path(g, "M-6-22A27 27 0 0 1 24-12", null, "#463c63", 3);
  const low = `M-20 10C-50 ${22 + open} -84 ${32 + open} -108 ${40 + open}C-84 ${10 + open} -50 4 -20 4Z`;
  path(g, low, "#ff7a14", ink, 5);
  path(g, "M-16-18C-60-40-112-16-116 34C-90 14-56 8-18 10Z", "#ffc21a", ink, 5);
  path(g, "M-20-14C-58-32-98-14-110 14C-84-6-52-10-20-6Z", "#ff9417");
  path(g, "M-116 34C-114 14-104 0-94-7C-98 6-100 14-100 23Z", "#17131f");
  path(g, "M-60-24C-54-14-54-2-58 9", null, "rgba(150,40,0,.35)", 2.5);
  path(g, "M-42-23C-38-14-38-2-42 9", null, "rgba(150,40,0,.35)", 2.5);
  circ(g, 2, -5, 11.5, "#19b8c9"); circ(g, 2, -5, 7.4, "#fff"); circ(g, 1, -5, 5.2, "#17131f"); circ(g, -1, -7, 1.7, "#fff");
};
const monstera = (g, c, v) => {
  g.beginPath(); g.moveTo(0, 40);
  const R = [44, 58, 40, 60, 38, 56, 36, 48, 30, 34];
  for (const s of [1, -1]) {
    const pts = R.map((r, i) => { const a = Math.PI / 2 - s * (0.35 + i * 0.295); return [Math.cos(a) * r, Math.sin(a) * r * 1.02 - 4]; });
    if (s < 0) pts.reverse();
    if (s > 0) g.lineTo(4, 30);
    pts.forEach(([x, y], i) => { if (i % 2 === (s > 0 ? 0 : 1)) g.quadraticCurveTo(x * 1.12, y * 1.12, x, y); else g.lineTo(x * 0.62, y * 0.62), g.lineTo(x * 1.02, y * 1.02); });
    if (s > 0) g.lineTo(0, -52);
  }
  g.closePath(); g.fillStyle = c; g.fill();
  g.strokeStyle = v; g.lineWidth = 2.2; g.lineCap = "round"; g.beginPath(); g.moveTo(0, 54); g.lineTo(0, -44);
  for (const k of [22, 6, -10, -25]) for (const s of [-1, 1]) { g.moveTo(0, k + 8); g.quadraticCurveTo(s * 14, k + 2, s * 30, k - 6); }
  g.stroke();
};
const blade = (g, c, v) => {
  path(g, "M0 0C22-24 24-74 0-122C-24-74-22-24 0 0Z", c);
  g.strokeStyle = v; g.lineWidth = 1.8; g.beginPath(); g.moveTo(0, 4); g.lineTo(0, -114);
  for (let k = 0; k < 9; k++) for (const s of [-1, 1]) { g.moveTo(0, -12 - k * 11); g.lineTo(s * 14 * Math.sin(((k + 1.6) / 11) * Math.PI), -21 - k * 11); }
  g.stroke();
};
const hibiscus = (g, r, c, d) => {
  for (let k = 0; k < 5; k++) { g.save(); g.rotate((k * TAU) / 5); path(g, `M0 0C${-r * 0.8}${-r * 0.4} ${-r * 0.6}${-r * 1.15} 0${-r}C${r * 0.6}${-r * 1.15} ${r * 0.8}${-r * 0.4} 0 0Z`, c); path(g, `M0 0L0${-r * 0.6}`, null, d, r * 0.07); g.restore(); }
  circ(g, 0, 0, r * 0.24, d); path(g, `M0 0L${r * 0.5}${-r * 0.62}`, null, "#ffe37a", r * 0.13); circ(g, r * 0.52, -r * 0.64, r * 0.13, "#fff3b8");
};
/** A soft shade behind the date. */
const scrim = (q, c) => { q.save(); q.scale(1, 0.62); q.fillStyle = rad(q, 0, 0, 40, 250, [[0, `rgba(${c},.88)`], [0.5, `rgba(${c},.66)`], [1, `rgba(${c},0)`]]); q.fillRect(0, 0, 260, 260); q.restore(); };
const CAR = "M0-42H34V-36H30L31-12H20L16-30L4-31V-12H0ZM16-6L20-23C40-33 58-40 74-46L84-47L90-31L104-29L118-25C148-20 180-13 206-8L208-4H16ZM186-9H220V-3H186ZM214-15H221V-2H214Z";

/** Letters one by one, so each can lean and overlap. */
const letters = (q, text, font, width, fn) => {
  q.font = font; q.textAlign = "center"; q.textBaseline = "alphabetic"; q.lineJoin = q.lineCap = "round";
  const w = [...text].map((c) => q.measureText(c).width), k = width / w.reduce((a, b) => a + b, 0);
  let x = 0;
  return [...text].map((c, i) => { const m = x + (w[i] * k) / 2; x += w[i] * k; return () => fn(c, m, i); });
};

/* ── 1. Graffiti wall ── */
const jaguar = (g, ink) => {
  for (const s of [-1, 1]) { path(g, `M${s * 26}-44C${s * 34}-72 ${s * 64}-70 ${s * 58}-34Z`, "#ffa714", ink, 5); path(g, `M${s * 34}-46C${s * 40}-60 ${s * 54}-58 ${s * 51}-40Z`, "#ff3d7f"); }
  path(g, "M0-56C40-56 62-34 60-2C58 34 34 58 0 60C-34 58-58 34-60-2C-62-34-40-56 0-56Z", "#ffbf1f", ink, 5);
  path(g, "M0-53C-38-53-59-34-57-2C-55 30-34 54-8 57C-34 30-34-20 0-53Z", "#ff9b12");
  for (const [x, y, r] of [[-20, -40, 5], [0, -45, 5], [20, -40, 5], [-11, -29, 3.8], [11, -29, 3.8], [-43, -22, 5.5], [43, -22, 5.5], [-49, 0, 5], [49, 0, 5], [-44, 20, 5], [44, 20, 5], [-32, 38, 4], [32, 38, 4]]) {
    g.strokeStyle = ink; g.lineWidth = 3.4; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x, y, r, k * 2.1 + x, k * 2.1 + x + 1.35); g.stroke(); }
  }
  for (const s of [-1, 1]) {
    path(g, `M${s * 8}-4C${s * 14}-20 ${s * 34}-20 ${s * 40}-8C${s * 32} 4 ${s * 16} 4 ${s * 8}-4Z`, "#12e0c8", ink, 4);
    ell(g, s * 24, -8, 3.4, 7.5, 0, ink); circ(g, s * 24 - 2, -11, 1.6, "#fff");
    ell(g, s * 13, 28, 17, 13, 0, "#fff6df");
    for (const k of [0, 1, 2]) circ(g, s * (10 + k * 5), 26 + (k % 2) * 5, 1.3, ink);
  }
  path(g, "M-20 38C-10 34 10 34 20 38C18 56 8 60 0 60C-8 60-18 56-20 38Z", "#8d0f3f", ink, 4);
  poly(g, [[-15, 38], [-8, 37], [-11, 49]], "#fff"); poly(g, [[15, 38], [8, 37], [11, 49]], "#fff");
  path(g, "M-12 10H12C12 20 4 24 0 26C-4 24-12 20-12 10Z", "#ff3d7f", ink, 4);
  path(g, "M0 26V35", null, ink, 3.5);
};
const can = (g, c) => {
  g.fillStyle = "#1a0b2e"; g.beginPath(); g.roundRect(-10, -3, 20, 40, 4); g.fill();
  g.fillStyle = "#e9edf2"; g.beginPath(); g.roundRect(-8, -1, 16, 36, 3); g.fill();
  g.fillStyle = c; g.fillRect(-8, 8, 16, 18); g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(-5, 0, 3, 34);
  g.fillStyle = "#1a0b2e"; g.beginPath(); g.roundRect(-5, -13, 10, 11, 2); g.fill(); g.fillStyle = "#fff"; g.fillRect(-3, -11, 6, 7);
};
const grafiti = {
  cls: "boyali g1", title: "Interlagos", flat: 1, fit: 1, tilt: 1, box: [0.185, 0.178, 0.62, 0.262], ground: "#d81862", ink: "#fff",
  full(o) {
    const K = kit(o, 360), { g, h, E, t } = K, ink = "#1a0b2e";
    paint(K, "duvar", (q) => {
      q.fillStyle = "#e41f6c"; q.fillRect(0, 0, 396, h);
      for (let i = 0; i < 22; i++) { const a = (i * TAU) / 22; poly(q, [[198, 190], [198 + Math.cos(a) * 700, 190 + Math.sin(a) * 700], [198 + Math.cos(a + TAU / 44) * 700, 190 + Math.sin(a + TAU / 44) * 700]], "#cf145c"); }
      /* leaves behind the animals */
      const L = [[36, 246, 1.0, -0.9, "#0fb5a6"], [18, 330, 1.05, -1.9, "#0b8f8c"], [142, 318, 0.75, 0.6, "#12c79a"], [372, 214, 1.0, 0.7, "#0fb5a6"], [388, 338, 1.0, 1.9, "#12c79a"], [262, 326, 0.7, -0.3, "#0b8f8c"]];
      for (const [x, y, s, r, c] of L) at(q, x, y, s, r, (u) => { u.shadowColor = ink; u.shadowBlur = 0; monstera(u, c, "rgba(5,50,70,.55)"); });
      /* cloud that carries the track */
      const C = [[92, 150, 44], [150, 122, 46], [214, 118, 44], [276, 136, 50], [318, 180, 46], [300, 232, 42], [240, 248, 44], [180, 224, 50], [112, 200, 46]];
      for (const [d, c] of [[10, ink], [6, "#fff"], [0, "#4a1b8f"]]) { q.fillStyle = c; for (const [x, y, r] of C) { q.beginPath(); q.arc(x, y, r + d, 0, TAU); q.fill(); } }
      poly(q, [[110, 150], [280, 130], [300, 230], [170, 235]], "#4a1b8f");
      for (const [x, y, r] of C) { q.strokeStyle = "rgba(180,130,255,.5)"; q.lineWidth = 3; q.beginPath(); q.arc(x, y, r - 8, 3.6, 4.7); q.stroke(); }
      for (let i = 0; i < 90; i++) circ(q, 70 + rnd(i, 1) * 270, 100 + rnd(i, 2) * 180, 0.5 + rnd(i, 3) ** 3 * 2.6, ["#ffd400", "#12e0c8", "#ff5aa0"][i % 3]);
      at(q, 76, 287, 1.0, -0.09, (u) => jaguar(u, ink));
      at(q, 330, 276, 0.86, -0.05, (u) => toucan(u, ink, 3));
      /* pavement: the paulista pattern */
      const Y = h - 50; q.fillStyle = "#f3eee2"; q.fillRect(0, Y, 396, 60);
      for (let i = 0; i < 18; i++) for (let j = 0; j < 3; j++) { const x = i * 24 - 6, y = Y + 4 + j * 18, f = (i + j) % 2; q.fillStyle = "#211a28"; q.beginPath(); for (const [a, b] of [[0, 0], [14, 0], [14, 6], [24, 6], [24, 12], [10, 12], [10, 18], [0, 18]]) q.lineTo(x + (f ? 24 - a : a), y + b); q.fill(); }
      q.fillStyle = "#1a0b2e"; q.fillRect(0, Y - 3, 396, 5);
      /* lettering */
      const S = letters(q, "INTERLAGOS", '400 62px "Righteous"', 356, (c, x, i) => { q.save(); q.translate(20 + x, 408 + [0, 5, -3, 4, -2, 5, -4, 3, -3, 2][i]); q.rotate([-0.09, 0.05, -0.04, 0.07, -0.06, 0.04, 0.08, -0.05, 0.05, 0.1][i]); q.scale(1.08, 1.32); S.go(c, i); q.restore(); });
      const pass = (go) => { S.go = go; S.forEach((f) => f()); };
      pass((c) => { q.strokeStyle = "#fff"; q.lineWidth = 17; q.strokeText(c, 1, 3); });
      for (let k = 7; k > 0; k--) pass((c) => { q.strokeStyle = q.fillStyle = k > 5 ? ink : "#5a1fb0"; q.lineWidth = 9; q.strokeText(c, k * 0.7, k); });
      pass((c) => { q.strokeStyle = ink; q.lineWidth = 9; q.strokeText(c, 0, 0); });
      pass((c, i) => { q.fillStyle = lin(q, 0, -44, 0, 4, [[0, "#fff36b"], [0.48, "#ffc400"], [0.5, "#12e0c8"], [1, "#0a8fd0"]]); q.fillText(c, 0, 0); q.save(); q.globalAlpha = 0.75; q.fillStyle = "#fff"; q.beginPath(); q.ellipse(-9 + (i % 3) * 2, -35, 4, 1.7, -0.5, 0, TAU); q.fill(); q.restore(); });
      for (const [x, l] of [[52, 26], [128, 15], [204, 31], [262, 18], [352, 24]]) { q.fillStyle = "#0a8fd0"; q.beginPath(); q.roundRect(x, 404, 3.4, l, 2); q.fill(); circ(q, x + 1.7, 404 + l, 2.7, "#0a8fd0"); }
      /* 1991, cut from card and sprayed once */
      at(q, 236, 562, 0.64, 0, (u) => {
        u.shadowColor = "rgba(20,5,35,.8)"; u.shadowBlur = 14; path(u, CAR, ink); u.shadowBlur = 0; path(u, CAR, ink);
        for (const [x, r] of [[38, 15.5], [168, 13.5]]) { circ(u, x, -r + 5, r, ink); circ(u, x, -r + 5, r * 0.42, "#e41f6c"); }
        circ(u, 98, -36, 7.6, ink); path(u, "M103-29L114-40L112-56", null, ink, 5); path(u, "M113-48L108-98", null, ink, 2.6);
        path(u, "M107-98C90-104 74-90 52-97V-64C74-57 90-71 108-65Z", "#12c76a"); poly(u, [[80, -96], [101, -81], [80, -66], [59, -80]], "#ffd400"); circ(u, 80, -81, 6, "#2348c8");
        u.fillStyle = "#e41f6c"; u.fillRect(60, -40, 2.6, 34); u.fillRect(140, -30, 2.6, 26);
      });
      q.fillStyle = ink; q.font = '400 21px "Saira Stencil One"'; q.textAlign = "left"; q.fillText("1991", 332, 521);
      /* bricks over all the paint */
      for (let y = 0, j = 0; y < Y - 3; y += 14, j++) {
        for (let i = -1; i < 13; i++) { const x = i * 33 + (j % 2) * 16.5; const v = rnd(i + 3, j); q.fillStyle = v > 0.5 ? `rgba(255,255,255,${(v - 0.5) * 0.09})` : `rgba(30,0,30,${(0.5 - v) * 0.13})`; q.fillRect(x, y, 32, 13); q.fillStyle = "rgba(30,0,30,.2)"; q.fillRect(x + 32, y, 1.1, 13); }
        q.fillStyle = "rgba(30,0,30,.2)"; q.fillRect(0, y + 13, 396, 1.1); q.fillStyle = "rgba(255,255,255,.09)"; q.fillRect(0, y + 14.1, 396, 0.8);
      }
      scrim(q, "70,0,50");
    });
    /* the lap, sprayed */
    for (let i = 0; i < 260; i++) { const e = E[Math.floor(rnd(i, 21) * 360)], a = rnd(i, 22) * TAU, d = 9 + rnd(i, 23) ** 2 * 17; circ(g, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, 0.4 + rnd(i, 24) * 0.9, "rgba(255,225,60,.75)"); }
    g.save(); g.shadowColor = "#ffe600"; g.shadowBlur = 26; rope(g, E, 15, "#ffd400"); g.restore();
    rope(g, E, 20, ink);
    const D = [18, 52, 96, 140, 171, 215, 262, 301, 338];
    D.forEach((i, k) => { const e = E[i], l = 14 + 25 * rnd(k, 31) + (t ? 5 * Math.sin(t / 14 + k) : 0); for (const [w, c, d] of [[6.4, ink, 1.5], [3.2, "#ffd400", 0]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(e.x, e.y + l + d); g.stroke(); } circ(g, e.x, e.y + l, 2.6, "#ffd400"); });
    rope(g, E, 14, "#ffd400"); rope(g, E, 8, "#ffec5c"); rope(g, E, 2, "#fff", [16, 20, 5, 30]);
    const e = E[Math.floor(292 + t * 1.6) % 360];
    if (t) for (let k = 0; k < 46; k++) { const b = E[(Math.floor(292 + t * 1.6) - k + 3600) % 360]; circ(g, b.x, b.y, 6 * (1 - k / 50), `rgba(18,224,200,${0.75 * (1 - k / 46)})`); }
    circ(g, e.x, e.y, 15, rad(g, e.x, e.y, 1, 15, [[0, "rgba(255,255,255,.95)"], [0.4, "rgba(18,224,200,.75)"], [1, "rgba(18,224,200,0)"]]));
    at(g, e.x + 21, e.y - 5, 1.02, 0.42 + (t ? Math.sin(t / 5) * 0.08 : 0), (u) => can(u, "#12c7b8"));
  },
};

/* ── 2. Between the lakes ── */
const LEFT = "M-60 84C34 86 66 120 50 160C36 196 82 214 66 262C54 300 10 344-60 350Z", RIGHT = "M456 96C366 92 326 128 344 168C358 200 314 222 332 266C346 304 390 346 456 350Z";
const macaw = (g, f) => {
  path(g, `M6 0C26 ${-34 * f} 60 ${-52 * f} 92 ${-46 * f}C74 ${-24 * f} 48 ${4 * f} 14 12Z`, "#1167d8"); path(g, `M10 4C30 ${-16 * f} 52 ${-28 * f} 74 ${-30 * f}C58 ${-12 * f} 38 ${4 * f} 16 11Z`, "#ffc61a");
  path(g, `M-2 2C-18 ${-34 * f}-46 ${-56 * f}-78 ${-54 * f}C-64 ${-28 * f}-40 ${2 * f}-6 13Z`, "#0e58bd"); path(g, `M-4 6C-18 ${-18 * f}-40 ${-34 * f}-62 ${-37 * f}C-50 ${-16 * f}-32 ${4 * f}-8 12Z`, "#ffb300");
  path(g, "M-10 10C-2-4 24-8 38-4C46 0 46 10 38 14C20 18 2 20-10 10Z", "#ffc61a"); path(g, "M-8 9C-36 14-62 26-84 40C-58 34-28 28 0 16Z", "#1167d8"); path(g, "M22-6C34-12 46-6 46 2L32 0Z", "#1167d8"); path(g, "M44-1C54 0 54 10 46 14L42 7Z", "#1b1622"); circ(g, 38, 1, 5, "#fff"); circ(g, 39, 1, 1.9, "#1b1622");
};
const goller = {
  cls: "boyali g2", title: "Interlagos", flat: 1, fit: 1, tilt: 1, box: [0.25, 0.212, 0.5, 0.222], ground: "#0d4a35", ink: "#fff3d6",
  full(o) {
    const K = kit(o, 360), { g, h, E, t } = K;
    paint(K, "goller", (q) => {
      q.fillStyle = "#ffbe1f"; q.fillRect(0, 0, 396, h);
      const cx = E.reduce((s, e) => s + e.x, 0) / 360, cy = E.reduce((s, e) => s + e.y, 0) / 360;
      /* the land glows out from the lap in record-sleeve bands */
      [[150, "#ff9d1c"], [122, "#ffb01e"], [94, "#ffc62e"], [66, "#ffd84d"], [40, "#ffe884"]].forEach(([w, c]) => { rope(q, E, w, c); });
      void cx; void cy;
      for (const d of [LEFT, RIGHT]) {
        const p = new Path2D(d); q.lineJoin = "round";
        for (const [w, c] of [[44, "#f0441f"], [32, "#ff5f8a"], [20, "#fff3d6"], [8, "#0d4a35"]]) { q.strokeStyle = c; q.lineWidth = w; q.stroke(p); }
        q.save(); q.clip(p); q.fillStyle = "#063f6b"; q.fillRect(-60, 0, 520, 400);
        for (const [w, c] of [[104, "#07588a"], [80, "#0b78a6"], [58, "#10a0bd"], [38, "#22c3c9"], [20, "#7fe3d4"], [7, "#fff3d6"]]) { q.strokeStyle = c; q.lineWidth = w; q.stroke(p); }
        q.restore();
      }
      /* canopy above and below */
      const G = ["#0d4a35", "#11633f", "#1a8a4c", "#0a3a2e", "#2fa84f"], v = "rgba(255,243,214,.28)";
      q.fillStyle = "#0a3a2e"; q.fillRect(0, 0, 396, 62);
      const T = [[10, 66, 1.05, 2.75, 1], [66, 76, 0.95, 3.3, 2], [122, 60, 1.05, 2.9, 0], [178, 70, 0.9, 3.4, 1], [232, 56, 1, 2.9, 2], [286, 58, 0.95, 3.3, 0], [348, 80, 1.05, 3.0, 1], [400, 112, 0.95, 3.7, 2]];
      for (const [x, y, s, r, c] of T) at(q, x, y - 28, s, r, (u) => monstera(u, G[c], v));
      for (const [x, y, s, r, c] of [[150, 20, 0.75, 3.35, 4], [208, 12, 0.72, 2.95, 1], [262, 18, 0.7, 3.3, 4], [6, 84, 0.62, 2.0, 4]]) at(q, x, y, s, r, (u) => blade(u, G[c], v));
      scrim(q, "6,34,27");
      q.fillStyle = G[0]; q.fillRect(0, 336, 396, h);
      const B = [[-4, 330, 1.05, -0.5, 2], [52, 348, 0.95, 0.2, 1], [104, 352, 0.95, -0.25, 0], [156, 350, 0.85, 0.3, 2], [208, 354, 0.95, -0.1, 1], [262, 352, 0.85, 0.35, 0], [398, 336, 1.05, 0.5, 2], [352, 356, 0.95, -0.1, 1]];
      for (const [x, y, s, r, c] of [[24, 362, 0.9, -0.35, 4], [130, 366, 0.72, -0.12, 1], [186, 368, 0.7, 0.24, 4], [236, 366, 0.74, -0.2, 2], [390, 372, 0.95, -0.28, 4]]) at(q, x, y, s, r, (u) => blade(u, G[c], v));
      for (const [x, y, s, r, c] of B) at(q, x, y, s, r, (u) => monstera(u, G[c], v));
      q.fillStyle = lin(q, 0, 344, 0, 392, [[0, "rgba(13,74,53,0)"], [1, "#0d4a35"]]); q.fillRect(0, 344, 396, h);
      for (let i = 0; i < 12; i++) at(q, 10 + i * 36, 500 + 60 * rnd(i, 2) + 40, 0.9, rnd(i, 5) * 6, (u) => monstera(u, "#0a3f2e", "rgba(20,110,70,.35)"));
      for (const [x, y, r, c] of [[34, 324, 21, "#ff4f86"], [80, 340, 14, "#ff7a3c"], [214, 338, 16, "#ff4f86"], [378, 92, 15, "#ff4f86"]]) at(q, x, y, 1, x, (u) => hibiscus(u, r, c, "#a3123f"));
      at(q, 338, 298, 0.62, 0, (u) => toucan(u, "#0a2a22", 0));
      /* lettering, one band inside the other */
      const S = letters(q, "Interlagos", '400 74px "Righteous"', 340, (c, x) => S.go(c, 26 + x));
      const pass = (go) => { S.go = go; S.forEach((f) => f()); };
      for (const [w, c, dy] of [[30, "#0a3a2e", 5], [27, "#22c3c9", 0], [20, "#ff4f86", 0], [13, "#ff8a1c", 0], [6, "#ffd23a", 0]]) pass((ch, x) => { q.strokeStyle = c; q.lineWidth = w; q.strokeText(ch, x, 424 + dy); });
      pass((ch, x) => { q.fillStyle = "#fffaf0"; q.fillText(ch, x, 424); });
    });
    g.save(); g.translate(2, 4); rope(g, E, 18, "rgba(120,50,0,.35)"); g.restore();
    rope(g, E, 18, "#fff9ea"); rope(g, E, 18, "#f0341f", [9, 9]); rope(g, E, 12.5, "#17221f"); rope(g, E, 1.6, "#ffe884", [8, 8]);
    if (t) for (let k = 0; k < 34; k++) { const e = E[(Math.floor(t * 1.7) - k + 3600) % 360]; circ(g, e.x, e.y, 4.6 * (1 - k / 38), `rgba(255,232,132,${1 - k / 34})`); }
    /* boats */
    for (const [x, y, s, c, p] of [[22, 176, 1, "#ff4f86", 0], [30, 268, 0.75, "#ffbe1f", 2], [374, 170, 0.8, "#fff9ea", 4]]) at(g, x + (t ? Math.sin(t / 30 + p) * 7 : 0), y, s, t ? Math.sin(t / 12 + p) * 0.06 : 0, (u) => { ell(u, 0, 10, 17, 2.5, 0, "rgba(255,255,255,.55)"); path(u, "M-13 3H14L9 9H-9Z", "#fff9ea"); path(u, "M1-24V1H15Z", c); path(u, "M-1-18V1H-10Z", "#fff9ea"); });
    at(g, 330 - (t ? (t * 0.9) % 90 : 0) * 0, 122 + (t ? Math.sin(t / 9) * 4 : 0), [-0.62, 0.62], -0.1, (u) => macaw(u, t ? 0.35 + 0.65 * Math.abs(Math.cos(t / 7)) : 1));
    /* blue morpho */
    const bx = 112 + (t ? Math.sin(t / 23) * 16 : 0), by = 262 + (t ? Math.cos(t / 17) * 8 : 0), f = t ? 0.3 + 0.7 * Math.abs(Math.sin(t / 4)) : 0.9;
    at(g, bx, by, 0.8, -0.3, (u) => { for (const s of [-1, 1]) { u.save(); u.scale(s * f, 1); path(u, "M0 0C6-20 26-24 27-12C28-2 12 4 0 3ZM0 2C10 4 20 8 17 17C13 24 3 14 0 4Z", "#0a2a4a"); path(u, "M2-1C8-15 22-18 23-11C23-4 11 1 2 1ZM2 4C9 6 15 9 13 14C10 18 4 11 2 5Z", "#1ba8ff"); u.restore(); } ell(u, 0, 1, 1.6, 8, 0, "#0a1a2a"); });
  },
};

/* ── 3. Rain from above: the city is a reflection, the lap is a queue of umbrellas ── */
const umbrella = (g, x, y, r, rot, a, b) => {
  ell(g, x + 2.4, y + 3.4, r * 1.04, r * 1.04, 0, "rgba(0,0,8,.5)");
  g.save(); g.translate(x, y); g.rotate(rot);
  for (let k = 0; k < 8; k++) { const p = (k * TAU) / 8, n = ((k + 1) * TAU) / 8, m = (p + n) / 2; g.fillStyle = k % 2 ? b : a; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(p) * r, Math.sin(p) * r); g.quadraticCurveTo(Math.cos(m) * r * 0.9, Math.sin(m) * r * 0.9, Math.cos(n) * r, Math.sin(n) * r); g.fill(); }
  g.rotate(-rot); g.fillStyle = "rgba(255,255,255,.28)"; g.beginPath(); g.ellipse(-r * 0.32, -r * 0.36, r * 0.34, r * 0.2, -0.7, 0, TAU); g.fill();
  g.restore(); circ(g, x, y, Math.max(0.9, r * 0.1), "#fff");
};
const yagmur = {
  cls: "boyali g3", title: "Interlagos", flat: 1, fit: 1, tilt: 1, box: [0.13, 0.178, 0.74, 0.31], ground: "#141b2b", ink: "#fff",
  full(o) {
    const K = kit(o, 420), { g, h, E, n, t } = K;
    paint(K, "asfalt", (q) => {
      q.fillStyle = lin(q, 0, 0, 0, h, [[0, "#ff9a3d"], [0.13, "#ff5f6d"], [0.27, "#b03a8c"], [0.42, "#4b2f7f"], [0.55, "#1d2038"], [1, "#232834"]]); q.fillRect(0, 0, 396, h);
      /* lights smeared in the water */
      for (const [x, y, a, b, c] of [[60, 210, 60, 150, "255,70,130"], [180, 250, 50, 130, "255,170,40"], [318, 190, 70, 170, "40,200,220"], [250, 120, 60, 110, "255,90,60"], [20, 330, 60, 60, "40,200,220"], [390, 330, 60, 80, "255,70,130"]]) { q.save(); q.translate(x, y); q.scale(a / 100, b / 100); circ(q, 0, 0, 100, rad(q, 0, 0, 0, 100, [[0, `rgba(${c},.42)`], [1, `rgba(${c},0)`]])); q.restore(); }
      /* the skyline hangs upside down, as a puddle shows it */
      const win = (x, y, w, H, c, s, p = 0.45) => { for (let a = 0; a < w - 3; a += 5) for (let b = 0; b < H - 4; b += 6.5) if (rnd(a + s, b) > p) { q.fillStyle = c; q.globalAlpha = 0.35 + 0.6 * rnd(b, a + s); q.fillRect(x + a + 1.5, y + b, 2.8, 3.4); } q.globalAlpha = 1; };
      const bl = (x, w, H, c, l, s, p) => { q.fillStyle = c; q.fillRect(x, 0, w, H); win(x, 6, w, H - 6, l, s, p); };
      bl(-6, 40, 176, "#241a42", "#ffd27a", 1); bl(150, 32, 168, "#33204f", "#ffd27a", 5, 0.55); bl(352, 50, 218, "#241a42", "#ffd27a", 9); bl(210, 26, 150, "#33204f", "#ffd27a", 3, 0.5);
      /* Altino Arantes: steps and a mast */
      for (const [w, H] of [[62, 176], [48, 210], [34, 240], [20, 262], [9, 282]]) { q.fillStyle = "#1c1838"; q.fillRect(68 - w / 2, 0, w, H); } win(38, 6, 60, 166, "#ffe2a0", 21, 0.35); win(52, 178, 32, 56, "#ffe2a0", 25, 0.35); q.fillStyle = "#ffe2a0"; q.fillRect(67.2, 282, 1.6, 30);
      /* Copan: one long wave */
      const wave = (y) => { q.beginPath(); for (let x = 112; x <= 226; x += 3) q.lineTo(x, y + 9 * Math.sin((x - 112) / 18)); };
      for (let k = 0; k < 17; k++) { wave(94 + k * 7.6); q.strokeStyle = k % 2 ? "#1c1838" : "#6d5a9c"; q.lineWidth = 6.4; q.stroke(); if (k % 2 === 0) { q.setLineDash([4, 9 + (k % 3) * 5, 7, 6]); q.strokeStyle = "rgba(255,205,110,.85)"; q.lineWidth = 2.4; q.stroke(); q.setLineDash([]); } }
      /* the stayed bridge and its X */
      q.strokeStyle = "rgba(255,226,130,.95)"; q.lineWidth = 1; for (let k = 0; k < 15; k++) { q.beginPath(); q.moveTo(232 + k * 4.6, 118 + k * 2); q.lineTo(300, 250 - k * 5); q.moveTo(396 - k * 5, 128 + k); q.lineTo(306, 250 - k * 5); q.stroke(); }
      path(q, "M284 100L318 262M322 100L288 262", null, "#dfe7f5", 7); path(q, "M294 176H312", null, "#dfe7f5", 5); q.fillStyle = "#ff3d4f"; q.fillRect(226, 116, 180, 4.5);
      /* ripple: shift the picture line by line */
      const c = q.canvas, d = c.width / 396; q.save(); q.setTransform(1, 0, 0, 1, 0, 0);
      const copy = document.createElement("canvas"); copy.width = c.width; copy.height = c.height; copy.getContext("2d").drawImage(c, 0, 0); const H = Math.round(345 * d);
      for (let y = 0; y < H; y += 2) { const f = y / d, m = (0.35 + f / 230) * d; q.drawImage(copy, 0, y, c.width, 2, Math.sin(f / 3.1) * m * 0.6 + Math.sin(f / 9 + 1) * m * 0.7, y, c.width, 2); }
      q.restore();
      q.fillStyle = lin(q, 0, 0, 0, 350, [[0, "rgba(14,19,33,.12)"], [0.6, "rgba(16,22,38,.12)"], [1, "rgba(29,32,56,1)"]]); q.fillRect(0, 0, 396, 350);
      for (let i = 0; i < 5200; i++) { q.fillStyle = i % 2 ? "rgba(255,255,255,.055)" : "rgba(0,0,10,.16)"; q.fillRect(rnd(i, 1) * 396, rnd(i, 2) * h, 1.2, 1.2); }
      /* road paint: lettering drawn long, as on a street */
      const S = letters(q, "INTERLAGOS", '900 50px "Overpass"', 356, (ch, x) => { q.save(); q.translate(20 + x, 436); q.scale(1, 2.05); q.fillText(ch, 0, 0); q.restore(); });
      q.fillStyle = "rgba(0,0,10,.5)"; q.save(); q.translate(1.5, 2.5); S.forEach((f) => f()); q.restore(); q.fillStyle = "#f6f4ea"; S.forEach((f) => f());
      for (let i = 0; i < 1100; i++) { const x = rnd(i, 7) * 396, y = 358 + rnd(i, 8) * 82; q.fillStyle = `rgba(29,34,48,${0.25 + 0.6 * rnd(i, 9)})`; q.fillRect(x, y, 0.7 + rnd(i, 10) ** 4 * 7, 0.7 + rnd(i, 11) ** 3 * 2.2); }
      for (const y of [346, 351.5]) { q.fillStyle = "#ffc81f"; q.fillRect(0, y, 396, 2.6); } for (let i = 0; i < 150; i++) { q.fillStyle = "#1b2030"; q.fillRect(rnd(i, 12) * 396, 345 + rnd(i, 13) * 9, 1 + rnd(i, 14) * 5, 1.4); }
      scrim(q, "10,14,26");
      /* people with dark umbrellas, out of the lap's way */
      let c0 = 0; for (let i = 0; i < 900 && c0 < 34; i++) { const x = rnd(i, 31) * 400, y = 104 + rnd(i, 32) * 226; if (near(E, x, y)[0] < 25) continue; c0++; const k = ["#3d4a68", "#4a3f6e", "#2f5564", "#5b3a5e"][i % 4]; umbrella(q, x, y, 9 + rnd(i, 33) * 2, rnd(i, 34) * 3, k, "#20243f"); }
    });
    /* rings where drops land */
    for (let i = 0; i < 34; i++) { const z = (rnd(i, 41) + t / 34) % 1, s = Math.floor(rnd(i, 41) + t / 34), x = rnd(i + s * 7, 42) * 396, y = 100 + rnd(i + s * 7, 43) * 440; g.strokeStyle = `rgba(190,225,255,${0.5 * (1 - z)})`; g.lineWidth = 0.9; g.beginPath(); g.arc(x, y, 1 + z * 11, 0, TAU); g.stroke(); }
    g.save(); g.shadowColor = "rgba(255,200,30,.95)"; g.shadowBlur = 24; rope(g, E, 9, "rgba(255,190,30,.5)"); g.restore();
    const N = Math.round(E.len / 16.2);
    for (let i = 0; i < N; i++) {
      const p = ((i * n) / N + t * 0.55) % n, a = E[Math.floor(p)], b = E[(Math.floor(p) + 1) % n], f = p % 1, x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f;
      const [u, v] = i % 9 === 4 ? ["#17b35b", "#0f9449"] : i % 9 === 8 ? ["#2c6cf0", "#1c53cb"] : ["#ffd81f", "#ffb800"];
      umbrella(g, x, y, 10.6 + (i ? 0 : 3.6), rnd(i, 3) * 3 + t / 40, u, v);
      if (!i) for (const [r, c, w] of [[9.6, "#0f9d4c", 2.8], [5.2, "#1f4fd0", 2.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
    }
    g.lineWidth = 0.9; g.lineCap = "round";
    for (let i = 0; i < 70; i++) { const y = ((rnd(i, 51) * (h + 40) + t * 11) % (h + 40)) - 30, x = rnd(i, 52) * 430 - y * 0.05; if (x < 170 && y < 100) continue; g.strokeStyle = `rgba(215,235,255,${0.14 + 0.24 * rnd(i, 53)})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 1.6, y + 15 + 12 * rnd(i, 54)); g.stroke(); }
  },
};

export const INTERLAGOS = { grafiti, goller, yagmur };
