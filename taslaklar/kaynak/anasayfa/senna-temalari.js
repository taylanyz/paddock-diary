/* Interlagos 1991: two posters with Senna at the centre. Card units: 396 wide, 620 high. No team marks anywhere. */
import { TAU, rnd, kit, layer, paint, rope, lin, rad } from "@/features/circuit-posters/art/kit";

const circ = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const ell = (g, x, y, a, b, r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
const poly = (g, p, c) => { g.fillStyle = c; g.beginPath(); p.forEach((a) => g.lineTo(...a)); g.closePath(); g.fill(); };
const path = (g, d, fill, line, w = 1) => {
  const p = new Path2D(d);
  if (fill) { g.fillStyle = fill; g.fill(p); }
  if (line) { g.strokeStyle = line; g.lineWidth = w; g.lineJoin = g.lineCap = "round"; g.stroke(p); }
};
const at = (g, x, y, s, r, fn) => { g.save(); g.translate(x, y); g.rotate(r); if (Array.isArray(s)) g.scale(...s); else g.scale(s, s); fn(g); g.restore(); };
const scrim = (q, c) => { q.save(); q.scale(1, 0.6); q.fillStyle = rad(q, 0, 0, 40, 240, [[0, `rgba(${c},.92)`], [0.55, `rgba(${c},.7)`], [1, `rgba(${c},0)`]]); q.fillRect(0, 0, 250, 250); q.restore(); };
const GREEN = "#009b3a", YELLOW = "#ffdf00", BLUE = "#002776", INK = "#07140e";

/** The helmet from the side, about 200 across, looking right. */
const helmet = (g) => {
  const shell = new Path2D("M-98 20C-104-60-50-104 8-102C64-100 100-62 104-8L98 6L104 40C104 66 92 84 70 90L30 95C10 96-20 92-50 86C-80 78-95 55-98 20Z");
  g.save(); g.clip(shell);
  g.fillStyle = rad(g, -10, -62, 10, 210, [[0, "#fff27a"], [0.3, "#ffdd0a"], [0.75, "#f2b600"], [1, "#a86a00"]]); g.fillRect(-120, -120, 240, 230);
  path(g, "M110-31C80-44 50-48 14-44C-30-40-70-32-106-15V6C-70-10-30-19 14-21L24-30C50-36 84-32 110-22Z", "#0a9a45");
  path(g, "M-106 30C-70 21-30 21 12 26L28 22C50 28 84 28 110 17V36C80 47 40 49 12 47C-30 44-66 46-106 56Z", "#1746b8");
  path(g, "M-106 8C-70-8-30-17 14-19M-106 28C-70 19-30 19 12 24", null, "rgba(255,255,255,.75)", 2);
  path(g, "M22-30C50-35 84-31 112-22V14C84 25 50 25 26 19C17 4 16-14 22-30Z", "#0b1018", "#05080c", 5);
  path(g, "M30-24C54-28 82-25 101-18V-6C80-13 52-15 28-10Z", "#53708c"); path(g, "M30-24C54-28 82-25 101-18V-13C80-19 52-21 29-17Z", "#d6e8f2");
  path(g, "M34 12C54 16 80 16 100 9", null, "#c98a1a", 3);
  circ(g, 20, -5, 7, "#cfd6db"); circ(g, 20, -5, 3, "#39424a");
  path(g, "M62 60L94 54V60L64 67ZM64 71L92 65V70L67 77Z", INK);
  ell(g, -40, -72, 34, 11, -0.55, "rgba(255,255,255,.55)");
  g.fillStyle = lin(g, 0, 30, 0, 98, [[0, "rgba(50,20,0,0)"], [1, "rgba(50,20,0,.45)"]]); g.fillRect(-120, 20, 240, 90);
  g.restore(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(shell);
};
const wheel = (g, x, y, r, t) => {
  circ(g, x, y, r, "#0a0c0d"); circ(g, x, y, r * 0.93, "#1a1e20"); circ(g, x, y, r * 0.64, "#08090a"); circ(g, x, y, r * 0.55, "#aab2b6"); circ(g, x, y, r * 0.47, "#3b4347");
  g.save(); g.translate(x, y); g.rotate(t / 2.5); for (let k = 0; k < 7; k++) { g.rotate(TAU / 7); g.fillStyle = "#c9d0d3"; g.beginPath(); g.moveTo(-r * 0.05, 0); g.lineTo(-r * 0.09, -r * 0.5); g.lineTo(r * 0.09, -r * 0.5); g.lineTo(r * 0.05, 0); g.fill(); } g.restore();
  circ(g, x, y, r * 0.12, "#e4322b"); g.strokeStyle = "rgba(255,255,255,.3)"; g.lineWidth = r * 0.05; g.beginPath(); g.arc(x, y, r * 0.86, 3.7, 5); g.stroke();
};
/** Rough people in the stands, some with a flag. */
const crowd = (q, y0, y1, seed, dark) => {
  for (let j = 0; y0 + j * 7 < y1; j++) for (let i = 0; i < 58; i++) {
    const x = i * 7 + (j % 2) * 3.5 + rnd(i, j + seed) * 2, y = y0 + j * 7, v = rnd(i + seed, j);
    circ(q, x, y, 2.3, `rgba(${dark},.95)`); q.fillStyle = v > 0.72 ? "#ffdf00" : v > 0.5 ? "#0b8a3c" : v > 0.42 ? "#e8efe2" : v > 0.36 ? "#2353b8" : `rgba(${dark},1)`; q.globalAlpha = 0.8; q.fillRect(x - 3, y + 2, 6, 5); q.globalAlpha = 1;
  }
};
const flaglet = (g, x, y, s, r) => at(g, x, y, s, r, (u) => { u.fillStyle = "#0b2417"; u.fillRect(-0.7, -2, 1.4, 22); u.fillStyle = GREEN; u.fillRect(0, -2, 20, 13); poly(u, [[10, -0.5], [18, 4.5], [10, 9.5], [2, 4.5]], YELLOW); circ(u, 10, 4.5, 2.8, BLUE); });
const rain = (g, h, t, n, a, skip) => {
  g.lineCap = "round"; for (let i = 0; i < n; i++) { const z = 0.5 + rnd(i, 54), y = ((rnd(i, 51) * (h + 60) + t * 12 * z) % (h + 60)) - 40, x = rnd(i, 52) * 460 - y * 0.17; if (skip(x, y)) continue; g.strokeStyle = `rgba(222,240,236,${a * (0.35 + rnd(i, 53) * 0.65)})`; g.lineWidth = 0.6 + z * 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3.4 * z, y + 19 * z); g.stroke(); }
};
/** The gearbox gate as a milled plate; the lever sits in sixth, where it stuck. */
const gate = (q, x, y) => at(q, x, y, 1, 0, (u) => {
  const W = 43, H = 49, r = (a, b, w, k, c) => { u.fillStyle = c; u.beginPath(); u.roundRect(a, b, w, k, 7); u.fill(); };
  u.save(); u.shadowColor = "rgba(0,0,0,.75)"; u.shadowBlur = 12; u.shadowOffsetY = 6; r(-W, -H, W * 2, H * 2, "#2a3230"); u.restore();
  r(-W, -H, W * 2, H * 2, lin(u, -W, -H, W, H, [[0, "#f2f5f3"], [0.3, "#a9b2b0"], [0.52, "#dfe5e2"], [0.75, "#8d9795"], [1, "#5b6563"]]));
  u.save(); u.beginPath(); u.roundRect(-W, -H, W * 2, H * 2, 7); u.clip(); for (let i = 0; i < 130; i++) { u.fillStyle = i % 2 ? "rgba(255,255,255,.13)" : "rgba(20,30,28,.09)"; u.fillRect(-W, -H + rnd(i, 1) * H * 2, W * 2, 0.7); } u.restore();
  u.strokeStyle = "rgba(255,255,255,.75)"; u.lineWidth = 1; u.beginPath(); u.roundRect(-W + 1.5, -H + 1.5, W * 2 - 3, H * 2 - 3, 6); u.stroke();
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const X = a * (W - 7), Y = b * (H - 7); circ(u, X, Y + 0.7, 3.6, "rgba(0,0,0,.4)"); circ(u, X, Y, 3.2, "#c9d0ce"); u.strokeStyle = "#3a4442"; u.lineWidth = 1.1; u.beginPath(); u.moveTo(X - 2, Y - 1.2 * a); u.lineTo(X + 2, Y + 1.2 * a); u.stroke(); }
  const S = "M-23-20V20M0-20V20M23-20V20M-23 0H23";
  u.save(); u.translate(0.8, 1.3); path(u, S, null, "rgba(255,255,255,.85)", 11); u.restore(); path(u, S, null, "#3d4745", 11); path(u, S, null, "#070b0a", 8.6);
  u.textAlign = "center"; u.font = '800 13.5px "Barlow Condensed"';
  for (const [n, a, b] of [["1", -23, -30], ["3", 0, -30], ["5", 23, -30], ["2", -23, 40], ["4", 0, 40]]) { u.fillStyle = "rgba(255,255,255,.8)"; u.fillText(n, a + 0.7, b + 0.9); u.fillStyle = "#27302e"; u.fillText(n, a, b); }
  /* lever */
  u.save(); u.shadowColor = "rgba(255,60,30,.9)"; u.shadowBlur = 16; circ(u, 23, 20, 12, "#b3140f"); u.restore();
  ell(u, 26, 25, 12.5, 11, 0.5, "rgba(0,0,0,.45)"); circ(u, 23, 19, 12.6, rad(u, 19, 14, 1, 17, [[0, "#ff9a85"], [0.25, "#f0402f"], [0.75, "#b3140f"], [1, "#5e0705"]]));
  u.fillStyle = "#fff"; u.font = '800 17px "Barlow Condensed"'; u.fillText("6", 23, 25); ell(u, 18.5, 12.5, 4.4, 2.2, -0.6, "rgba(255,255,255,.75)");
});
/** The name in gold, with the helmet's green and blue bands behind it. */
const name = (q, cx, y, width) => {
  const d = q.getTransform().a, c = document.createElement("canvas"); c.width = q.canvas.width; c.height = q.canvas.height;
  const p = c.getContext("2d"), F = '400 72px "U Yaris"'; q.font = F; const k = width / q.measureText("Interlagos").width, sy = k * 0.95;
  const put = (g, x, dy) => { g.save(); g.translate(cx + x, y + dy); g.scale(k, sy); g.lineJoin = "round"; g.textAlign = "center"; g.font = F; return () => g.restore(); };
  const stroke = (w, col, x = 0, dy = 0) => { const e = put(q, x, dy); q.strokeStyle = col; q.lineWidth = w; q.strokeText("Interlagos", 0, 0); e(); };
  /* the helmet's two stripes pass behind the word */
  for (const [a, w, c1, c2] of [[-27, 10, "#17b85d", "#077a36"], [-13.5, 10, "#2f6bf0", "#123a9c"]]) {
    const Y = (x) => y + a + 6 - x * 0.03;
    for (const [m, col] of [[1.6, "#fffbe0"], [0, lin(q, 0, y + a, 0, y + a + w, [[0, c1], [1, c2]])]]) poly(q, [[0, Y(0) - m], [396, Y(396) - m], [396, Y(396) + w + m], [0, Y(0) + w + m]], col);
  }
  q.save(); q.shadowColor = "rgba(0,0,0,.8)"; q.shadowBlur = 14; stroke(12, "#010a06", 2, 7); q.restore();
  for (let i = 7; i > 0; i--) stroke(8, i > 5 ? "#011009" : `rgb(${2 + (6 - i) * 2},${52 + (6 - i) * 13},${30 + (6 - i) * 7})`, i * 0.55, i);
  stroke(9, "#03150d"); stroke(3, "#fffbe0");
  p.scale(d, d); const e = put(p, 0, 0); p.fillStyle = "#fff"; p.fillText("Interlagos", 0, 0); e();
  p.globalCompositeOperation = "source-atop"; const X = cx - width / 2 - 8, W = width + 16;
  p.fillStyle = lin(p, 0, y - 46, 0, y + 12, [[0, "#fff9b8"], [0.2, "#ffe52e"], [0.5, "#ffd400"], [0.8, "#f0a800"], [1, "#c97f00"]]); p.fillRect(X, y - 60, W, 80);
  p.fillStyle = lin(p, 0, y - 46, 0, y - 28, [[0, "rgba(255,255,255,.6)"], [1, "rgba(255,255,255,0)"]]); p.fillRect(X, y - 60, W, 32);
  for (let i = 0; i < 90; i++) { const x = X + rnd(i, 111) * W, Y = y - 46 + rnd(i, 112) * 58, r = 0.5 + rnd(i, 113) ** 3 * 2.1; ell(p, x + r * 0.25, Y + r * 0.6, r, r, 0, "rgba(70,35,0,.38)"); ell(p, x, Y, r, r * 1.1, 0, "rgba(255,253,225,.55)"); circ(p, x - r * 0.3, Y - r * 0.35, r * 0.4, "#fff"); }
  q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.drawImage(c, 0, 0); q.restore();
};

/* ── A. Lap of honour ── */
const FW = 300, FH = 196;
const zafer = {
  cls: "boyali s1", title: "Interlagos", flat: 1, fit: 1, tilt: 1, box: [0.155, 0.176, 0.485, 0.212], ground: "#052a1a", ink: "#ffdf00",
  sub: () => "<b>1991</b> Vites altıda takılı kaldı,<br>yine kazandı",
  full(o) {
    const K = kit(o, 360), { g, h, E, t } = K, u = g.getTransform().a, FX = 9, FY = 66, B = 396;
    paint(K, "sahne", (q) => {
      q.fillStyle = lin(q, 0, 0, 0, 330, [[0, "#0b2a22"], [0.45, "#2c5a48"], [0.8, "#a9b77f"], [1, "#f3e39a"]]); q.fillRect(0, 0, 396, h);
      for (let i = 0; i < 46; i++) { const y = 10 + rnd(i, 2) * 210; ell(q, rnd(i, 1) * 420 - 10, y, 40 + rnd(i, 3) * 70, 9 + rnd(i, 4) * 15, 0, i % 2 ? "rgba(8,34,28,.17)" : "rgba(190,214,180,.1)"); }
      circ(q, 356, 262, 90, rad(q, 356, 262, 4, 90, [[0, "rgba(255,248,196,.95)"], [1, "rgba(255,240,160,0)"]]));
      /* city, stand, wall */
      for (let i = 0; i < 40; i++) { const w = 7 + rnd(i, 6) * 9, H = 12 + 38 * rnd(i, 7) ** 2; q.fillStyle = i % 2 ? "rgba(52,92,74,.75)" : "rgba(72,112,86,.65)"; q.fillRect(i * 10.4 - 5, 292 - H, w, H + 14); }
      path(q, "M-5 268L230 286H400V342H-5Z", "#0d3a28"); path(q, "M-5 262L232 281L400 279V285L232 288L-5 270Z", "#06231a"); crowd(q, 284, 336, 3, "14,38,28");
      for (const [x, y, s, r] of [[20, 268, 0.9, -0.15], [66, 282, 0.7, 0.1], [118, 276, 0.8, -0.2], [342, 280, 0.75, 0.12], [374, 286, 0.9, -0.1], [168, 288, 0.6, 0.1]]) flaglet(q, x, y, s, r);
      q.fillStyle = "#e9efe4"; q.fillRect(0, 336, 396, 12); for (let i = 0; i < 12; i++) { q.fillStyle = i % 2 ? GREEN : YELLOW; q.fillRect(i * 36, 338.5, 36, 7); } q.fillStyle = "#0a1f17"; q.fillRect(0, 347, 396, 3);
      /* standing water */
      q.fillStyle = lin(q, 0, 350, 0, B, [[0, "#b9bf86"], [0.35, "#5d7a66"], [1, "#1d352c"]]); q.fillRect(0, 350, 396, B - 350);
      for (let i = 0; i < 90; i++) { q.fillStyle = ["rgba(255,223,0,.4)", "rgba(0,190,90,.35)", "rgba(255,255,255,.4)", "rgba(228,50,43,.35)"][i % 4]; q.fillRect(rnd(i, 1) * 420 - 20, 351 + rnd(i, 2) * (B - 353), 10 + 36 * rnd(i, 3), 1.2); }
    });
    /* the flag: painted flat with the lap on it, then waved column by column */
    const L = layer(o, "bayrak", Math.round(FW * u), Math.round(FH * u), (q) => {
      q.scale(u, u); q.fillStyle = GREEN; q.fillRect(0, 0, FW, FH); poly(q, [[FW / 2, 9], [FW - 13, FH / 2], [FW / 2, FH - 9], [13, FH / 2]], YELLOW);
      circ(q, FW / 2, FH / 2, 69, BLUE); circ(q, FW / 2 - 16, FH / 2 - 20, 48, rad(q, FW / 2 - 16, FH / 2 - 20, 3, 60, [[0, "rgba(60,110,220,.5)"], [1, "rgba(60,110,220,0)"]]));
      for (let i = 0; i < 27; i++) { const a = rnd(i, 1) * TAU, d = Math.sqrt(rnd(i, 2)) * 61, r = 1.2 + rnd(i, 3) * 2.1; q.fillStyle = "#fff"; q.beginPath(); for (let k = 0; k < 10; k++) { const m = k % 2 ? r * 0.42 : r; q.lineTo(FW / 2 + Math.cos(a) * d + Math.sin((k * TAU) / 10) * m, FH / 2 + Math.sin(a) * d - Math.cos((k * TAU) / 10) * m); } q.fill(); }
      q.save(); q.translate(-FX, -FY); q.save(); q.translate(1.5, 3.5); rope(q, E, 16, "rgba(0,15,40,.45)"); q.restore(); rope(q, E, 15, "#fff"); rope(q, E, 10, "#0d1512"); rope(q, E, 1.4, "#fff", [7, 7]); q.restore();
      for (let y = 0; y < FH; y += 2.4) { q.fillStyle = "rgba(0,0,0,.035)"; q.fillRect(0, y, FW, 1); } q.fillStyle = "rgba(255,255,255,.5)"; q.fillRect(FW - 4, 0, 4, FH);
    });
    const wave = (x) => { const f = (FW - x) / FW; return Math.sin(x / 34 + t / 5.5) * 8.5 * f ** 0.6 + Math.sin(x / 15 + t / 4) * 2 * f + f * f * 9; };
    g.save(); g.shadowColor = "rgba(0,20,12,.5)"; g.shadowBlur = 0;
    for (let x = 0; x < FW; x += 2) {
      const y = FY + wave(x), s = (wave(x + 3) - wave(x - 3)) / 6; g.drawImage(L, x * u, 0, 2 * u, FH * u, FX + x, y, 2.6, FH);
      g.fillStyle = s > 0 ? `rgba(0,22,14,${Math.min(0.5, s * 1.25)})` : `rgba(255,255,255,${Math.min(0.32, -s * 0.8)})`; g.fillRect(FX + x, y, 2.05, FH);
    }
    g.restore();
    paint(K, "tarih", (q) => scrim(q, "3,30,20"));
    const bob = t ? Math.sin(t / 3) * 0.9 : 0;
    /* pole */
    g.save(); g.translate(0, bob); path(g, "M311 58L300 330", null, INK, 6.5); path(g, "M311 58L300 330", null, "#d9c493", 3.6); circ(g, 311, 56, 5, YELLOW); g.restore();
    /* spray thrown back */
    for (let i = 0; i < 54; i++) { const z = (rnd(i, 61) + t * 0.035) % 1; circ(g, 84 - z * 120, 376 - z * 74 * rnd(i, 62) - 4, 5 + z * 22, `rgba(232,240,226,${0.26 * (1 - z)})`); }
    paint(K, "golge", (q) => { ell(q, 220, 391, 230, 7, 0, "rgba(2,14,10,.65)"); });
    g.save(); g.translate(0, bob);
    /* far shoulder, then the driver */
    path(g, "M226 338C230 318 250 308 272 310C294 312 306 322 308 340Z", "#d5241f", INK, 3);
    at(g, 262, 296, 0.31, 0.03, helmet);
    /* car: engine cover, sidepod, tub, nose; cut in by the frame on both sides */
    path(g, "M-8 300H34V310H-8ZM-6 322H28V328H-6Z", "#f4f4ee", INK, 2.5); path(g, "M-8 292H40L37 334H26L28 306H-8Z", "#e4322b", INK, 2.5);
    path(g, "M30 362C66 340 120 322 172 306L190 283C196 277 216 277 222 283L229 318L238 336L318 338C348 341 384 351 410 361V386H30Z", "#f7f7f2", INK, 3.4);
    path(g, "M32 362C66 341 120 323 172 307L189 285C195 279 214 279 220 285L226 316C176 326 120 344 92 385H32Z", "#e4322b"); path(g, "M330 341C356 345 386 353 410 362V385H296Z", "#e4322b");
    path(g, "M193 288C198 284 211 284 216 288L218 301H188Z", INK); path(g, "M197 290H205V299H193Z", "#33403a");
    path(g, "M112 385C122 358 150 346 200 343H276L296 385Z", "#fffef8", INK, 2.6); path(g, "M236 350H270L286 380H250Z", "#14211b"); for (let k = 0; k < 4; k++) path(g, `M${240 + k * 8} 353L${253 + k * 8} 378`, null, "#4c5a52", 1.6);
    path(g, "M96 385H410V392H88Z", "#101815"); path(g, "M150 360H214", null, "#e4322b", 3); path(g, "M144 367H218", null, "#e4322b", 1.6);
    g.fillStyle = INK; g.font = '400 27px "U Yaris"'; g.textAlign = "center"; g.fillText("1", 330, 376);
    path(g, "M234 335C250 330 300 330 322 338L316 342H240Z", "#0c1411"); path(g, "M308 333C318 326 332 330 338 341L322 340Z", "rgba(210,232,236,.75)", INK, 1.8);
    path(g, "M332 336L340 326H354V335L342 339Z", "#e4322b", INK, 2.2); path(g, "M343 329H351V333H342Z", "#cfe0e4");
    /* arm and fist around the pole */
    path(g, "M284 334C292 322 304 312 314 298L306 276", null, INK, 21); path(g, "M284 334C292 322 304 312 314 298L306 276", null, "#d5241f", 15.5); path(g, "M288 326C296 318 304 310 309 300", null, "rgba(255,255,255,.28)", 3);
    path(g, "M298 279L314 274", null, "#fff", 5); path(g, "M293 252C296 245 310 244 314 250L316 270C312 278 298 279 294 272Z", "#f4f4ee", INK, 2.8); for (let k = 0; k < 3; k++) path(g, `M295 ${257 + k * 6}H306`, null, INK, 1.7);
    path(g, "M311 58L304.500 246", null, "#d9c493", 0.1);
    wheel(g, 58, 352, 41, t); wheel(g, 398, 358, 34, t);
    g.restore();
    for (let i = 0; i < 30; i++) { const z = (rnd(i, 71) + t * 0.05) % 1; circ(g, 60 - z * 90, 388 - Math.sin(z * 3) * 26 * rnd(i, 72), 0.8 + 1.7 * rnd(i, 73), `rgba(245,250,240,${0.8 * (1 - z)})`); }
    rain(g, B, t, 105, 0.55, (x, y) => x < 160 && y < 90);
    /* the straight comes towards us, wet enough to mirror the scene */
    paint(K, "asfalt", (q) => {
      q.fillStyle = lin(q, 0, B, 0, h, [[0, "#27443a"], [0.35, "#13291f"], [1, "#06140d"]]); q.fillRect(0, B, 396, h);
    });
    const d = u, src = g.canvas, M = 100;
    for (let y = 0; y < M; y += 2.5) { const k = y / M, off = Math.sin(y / 3.4 + t / 5) * (0.8 + k * 3.2); g.globalAlpha = 0.62 * (1 - k) ** 0.8; g.drawImage(src, 0, (B - 5 - y * 1.04) * d, 396 * d, 2.6 * d, off, B + 7 + y, 396, 2.8); }
    g.globalAlpha = 1;
    paint(K, "yer", (q) => {
      for (let i = 0; i < 5200; i++) { const y = B + 8 + rnd(i, 2) * (h - B), z = (y - B) / (h - B); q.fillStyle = i % 3 ? `rgba(0,8,4,${0.12 + 0.2 * z})` : `rgba(215,240,225,${0.05 + 0.1 * z})`; q.fillRect(rnd(i, 1) * 396, y, 0.8 + z * 1.5, 0.7 + z * 0.8); }
      /* tyre lines and the edge line, run to one point behind the car */
      for (const [a, b, c] of [[-150, -96, "rgba(0,6,3,.36)"], [-66, -22, "rgba(0,6,3,.3)"], [470, 540, "rgba(0,6,3,.36)"]]) poly(q, [[198 + (a - 198) * 0.42, B + 8], [198 + (b - 198) * 0.42, B + 8], [b, h], [a, h]], c);
      for (let i = 0; i < 80; i++) { const y = B + 12 + rnd(i, 5) ** 1.5 * 205; q.fillStyle = ["rgba(255,223,0,.2)", "rgba(20,200,105,.17)", "rgba(235,250,240,.2)"][i % 3]; q.beginPath(); q.ellipse(rnd(i, 4) * 396, y, 8 + 26 * rnd(i, 6), 0.7 + rnd(i, 7), 0, 0, TAU); q.fill(); }
      /* kerb, with a face and a shadow */
      for (let i = -1; i < 14; i++) { const x = i * 31; poly(q, [[x + 7, B - 1], [x + 38, B - 1], [x + 33, B + 6], [x + 2, B + 6]], i % 2 ? "#f4f6ee" : "#12a24c"); poly(q, [[x + 2, B + 6], [x + 33, B + 6], [x + 33, B + 9.5], [x + 2, B + 9.5]], i % 2 ? "#b4bdb2" : "#07602b"); }
      q.fillStyle = "rgba(255,255,255,.55)"; q.fillRect(0, B - 1, 396, 1); q.fillStyle = lin(q, 0, B + 9, 0, B + 18, [[0, "rgba(0,8,4,.65)"], [1, "rgba(0,8,4,0)"]]); q.fillRect(0, B + 9.5, 396, 9);
      name(q, 198, 454, 346); gate(q, 334, 526);
    });
    for (let i = 0; i < 22; i++) { const v = rnd(i, 41) + t / 30, z = v % 1, n = Math.floor(v), x = rnd(i + n * 7, 42) * 396, y = B + 24 + rnd(i + n * 7, 43) * 190; g.strokeStyle = `rgba(215,240,228,${0.4 * (1 - z)})`; g.lineWidth = 0.9; g.beginPath(); g.ellipse(x, y, 1 + z * 13, 0.5 + z * 4.5, 0, 0, TAU); g.stroke(); }
    rain(g, h, t, 40, 0.4, (x, y) => y < B);
  },
};

/* ── B. Through the visor ── */
const GLASS = "M34 166C80 150 140 144 198 144C256 144 316 150 362 166C376 172 380 186 378 204C376 244 366 282 350 304C342 314 330 318 316 320C240 328 156 328 80 320C66 318 54 314 46 304C30 282 20 244 18 204C16 186 20 172 34 166Z";
const vizor = {
  cls: "boyali s2", title: "Interlagos", flat: 1, fit: 1, tilt: 1, box: [0.19, 0.262, 0.62, 0.226], ground: "#ffcf00", ink: "#06331f",
  sub: () => "1991: vites altıda takılı kaldı, yine kazandı",
  full(o) {
    const K = kit(o, 360), { g, h, E, t } = K, glass = new Path2D(GLASS);
    paint(K, "kask", (q) => {
      q.fillStyle = lin(q, 0, 0, 0, 260, [[0, "#04231a"], [1, "#0c5a3a"]]); q.fillRect(0, 0, 396, h);
      const shell = new Path2D("M-34 640V262C-34 128 84 62 198 62C312 62 430 128 430 262V640Z"); q.save(); q.clip(shell);
      q.fillStyle = rad(q, 150, 110, 20, 560, [[0, "#fff58c"], [0.22, "#ffe11a"], [0.6, "#ffc800"], [1, "#d08a00"]]); q.fillRect(0, 0, 396, h);
      path(q, "M-20 172C60 120 130 108 198 108C266 108 336 120 416 172V214C330 150 260 142 198 142C136 142 66 150-20 214Z", "#0a9a45"); path(q, "M-20 170C60 118 130 106 198 106C266 106 336 118 416 170", null, "#fffbe0", 3.5);
      path(q, "M-20 268C40 330 130 336 198 336C266 336 356 330 416 268V318C356 372 266 376 198 376C130 376 40 372-20 318Z", "#1746b8"); path(q, "M-20 321C40 375 130 379 198 379C266 379 356 375 416 321", null, "#fffbe0", 3.5);
      ell(q, 116, 88, 52, 8, -0.33, "rgba(255,255,255,.6)");
      q.fillStyle = lin(q, 0, 0, 396, 0, [[0, "rgba(90,45,0,.42)"], [0.16, "rgba(90,45,0,0)"], [0.86, "rgba(90,45,0,0)"], [1, "rgba(90,45,0,.46)"]]); q.fillRect(0, 60, 396, h);
      /* chin vents */
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) path(q, `M${198 + s * 26} ${503 + k * 9}L${198 + s * 72} ${500 + k * 8}`, null, "#3b2600", 4.4);
      q.restore(); q.strokeStyle = "#03150d"; q.lineWidth = 4; q.stroke(shell);
      q.save(); q.shadowColor = "rgba(40,20,0,.65)"; q.shadowBlur = 14; q.shadowOffsetY = 5; q.strokeStyle = "#0b0f10"; q.lineWidth = 17; q.lineJoin = "round"; q.stroke(glass); q.restore(); q.strokeStyle = "#39434a"; q.lineWidth = 2; q.stroke(glass);
      /* what he sees: the wet straight, the stands, the light behind the rain */
      q.save(); q.clip(glass); q.fillStyle = lin(q, 0, 144, 0, 326, [[0, "#081a1c"], [0.3, "#1c4a44"], [0.5, "#8fa871"], [0.54, "#f7e58e"], [0.57, "#66805f"], [1, "#0a1a18"]]); q.fillRect(0, 130, 396, 210);
      circ(q, 198, 240, 120, rad(q, 198, 240, 2, 120, [[0, "rgba(255,250,200,.85)"], [1, "rgba(255,240,150,0)"]]));
      for (const s of [-1, 1]) { q.save(); q.translate(198, 242); q.scale(s, 1); poly(q, [[14, 0], [190, -52], [190, 26], [14, 3]], "#0b2f24"); for (let i = 0; i < 210; i++) { const z = rnd(i, 81), x = 18 + z * z * 172, y = (-0.27 * x + rnd(i, 82) * 0.36 * x) * 0.95; circ(q, x, y, 0.5 + z * z * 2.3, ["#ffdf00", "#17b35b", "#dfe9dc", "#1a4f3a"][i % 4]); } poly(q, [[14, 2], [190, 22], [190, 32], [14, 3.5]], "#e9efe4"); for (let i = 0; i < 9; i++) { const a = 14 + (i / 9) ** 1.6 * 176, b = 14 + ((i + 0.5) / 9) ** 1.6 * 176; poly(q, [[a, 2 + a * 0.108], [b, 2 + b * 0.108], [b, 3 + b * 0.15], [a, 3 + a * 0.15]], "#e4322b"); } q.restore(); }
      poly(q, [[190, 245], [206, 245], [330, 340], [66, 340]], "rgba(12,28,26,.55)"); for (let k = 0; k < 7; k++) { const a = (k / 7) ** 1.8, b = ((k + 0.55) / 7) ** 1.8; poly(q, [[198 - a * 5, 247 + a * 80], [198 + a * 5, 247 + a * 80], [198 + b * 5, 247 + b * 80], [198 - b * 5, 247 + b * 80]], "rgba(255,255,255,.7)"); }
      for (let i = 0; i < 60; i++) { q.fillStyle = ["rgba(255,223,0,.35)", "rgba(0,200,100,.28)", "rgba(255,255,255,.3)"][i % 3]; const y = 258 + rnd(i, 2) * 64; q.fillRect(rnd(i, 1) * 396, y, 8 + 34 * rnd(i, 3), 1.1); }
      q.fillStyle = "rgba(3,14,16,.38)"; q.fillRect(0, 130, 396, 210); q.restore();
      scrim(q, "3,30,20");
    });
    g.save(); g.clip(glass);
    g.save(); g.shadowColor = "rgba(255,223,0,.95)"; g.shadowBlur = 24; rope(g, E, 13, "#ffdf00"); g.restore(); rope(g, E, 14, "#fff9d0"); rope(g, E, 10.5, "#0a1512"); rope(g, E, 5.6, "#ffdf00"); rope(g, E, 1.4, "#fff");
    if (t) for (let k = 0; k < 40; k++) { const e = E[(Math.floor(t * 1.8) - k + 3600) % 360]; circ(g, e.x, e.y, 6.4 * (1 - k / 46), k < 13 ? `rgba(255,255,255,${1 - k / 40})` : k < 26 ? `rgba(23,200,95,${1 - k / 44})` : `rgba(50,110,255,${1 - k / 44})`); }
    rain(g, 330, t, 60, 0.35, (x, y) => y < 130);
    /* drops on the glass, some running */
    for (let i = 0; i < 95; i++) { const run = i % 7 === 0, x = 24 + rnd(i, 91) * 350 + (run && t ? Math.sin(t / 9 + i) * 1.5 : 0), y = 148 + ((rnd(i, 92) * 176 + (run ? t * (0.6 + rnd(i, 93)) : 0)) % 176), r = 0.9 + rnd(i, 94) ** 3 * 4.2; if (run) { g.strokeStyle = "rgba(225,240,240,.22)"; g.lineWidth = r * 0.9; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 16 - 20 * rnd(i, 95)); g.stroke(); } ell(g, x, y, r, r * 1.18, 0, "rgba(205,228,230,.34)"); g.strokeStyle = "rgba(0,18,18,.4)"; g.lineWidth = 0.6; g.stroke(); circ(g, x - r * 0.3, y - r * 0.4, r * 0.3, "rgba(255,255,255,.95)"); }
    g.restore();
    paint(K, "parlama", (q) => {
      q.save(); q.clip(glass); path(q, "M20 170C90 150 150 146 214 146L120 330H40Z", "rgba(255,255,255,.075)"); path(q, "M240 146H270L176 332H146Z", "rgba(255,255,255,.07)"); path(q, "M40 176C100 158 160 153 198 153C250 153 310 158 356 175", null, "rgba(255,255,255,.55)", 2.4); q.restore();
      for (const x of [11, 385]) { circ(q, x, 236, 14, "#0b0f10"); circ(q, x, 236, 10.5, "#c4cbd0"); circ(q, x, 236, 4, "#30383d"); }
      q.font = '400 72px "U Yaris"'; q.textAlign = "center"; const w = 344 / q.measureText("Interlagos").width; q.save(); q.translate(198, 442); q.scale(w, w * 0.92); q.lineJoin = "round"; q.strokeStyle = "#fff8c9"; q.lineWidth = 7; q.strokeText("Interlagos", 0, 0); q.fillStyle = "#06331f"; q.fillText("Interlagos", 0, 0); q.restore();
      for (let i = 0; i < 60; i++) { const x = rnd(i, 101) * 396, y = 340 + rnd(i, 102) * 270, r = 0.9 + rnd(i, 103) ** 2 * 3; ell(q, x, y, r, r * 1.2, 0, "rgba(255,250,200,.5)"); circ(q, x + r * 0.2, y + r * 0.6, r * 0.7, "rgba(150,90,0,.22)"); circ(q, x - r * 0.3, y - r * 0.4, r * 0.35, "#fff"); }
    });
    rain(g, h, t, 34, 0.5, (x, y) => (y > 130 && y < 340) || (x < 160 && y < 90));
  },
};
export const SENNA = { zafer, vizor };
