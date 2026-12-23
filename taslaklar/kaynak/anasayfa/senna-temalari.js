/* Interlagos through Senna's visor. The lap of honour, the other Senna idea, is on the site (art/wild/interlagos.js). Card units: 396 wide, 620 high. No team marks anywhere. */
import { TAU, rnd, kit, paint, rope, lin, rad } from "@/features/circuit-posters/art/kit";

const circ = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const ell = (g, x, y, a, b, r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
const poly = (g, p, c) => { g.fillStyle = c; g.beginPath(); p.forEach((a) => g.lineTo(...a)); g.closePath(); g.fill(); };
const path = (g, d, fill, line, w = 1) => {
  const p = new Path2D(d);
  if (fill) { g.fillStyle = fill; g.fill(p); }
  if (line) { g.strokeStyle = line; g.lineWidth = w; g.lineJoin = g.lineCap = "round"; g.stroke(p); }
};
const scrim = (q, c) => { q.save(); q.scale(1, 0.6); q.fillStyle = rad(q, 0, 0, 40, 240, [[0, `rgba(${c},.92)`], [0.55, `rgba(${c},.7)`], [1, `rgba(${c},0)`]]); q.fillRect(0, 0, 250, 250); q.restore(); };
const INK = "#07140e";

const rain = (g, h, t, n, a, skip) => {
  g.lineCap = "round"; for (let i = 0; i < n; i++) { const z = 0.5 + rnd(i, 54), y = ((rnd(i, 51) * (h + 60) + t * 12 * z) % (h + 60)) - 40, x = rnd(i, 52) * 460 - y * 0.17; if (skip(x, y)) continue; g.strokeStyle = `rgba(222,240,236,${a * (0.35 + rnd(i, 53) * 0.65)})`; g.lineWidth = 0.6 + z * 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3.4 * z, y + 19 * z); g.stroke(); }
};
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
export const SENNA = { vizor };
