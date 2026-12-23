import { rnd } from "../kit";
import { at, ell } from "../shapes";
import { glow, rect } from "./shared";

const CL = ["#e8332c", "#ffd21f", "#1e9e57", "#1f63d6", "#ff8a1c", "#f5f5f0"];
/** A scrambled cube seen from a corner; `solid` keeps every side one colour. */
const cube = (g, x, y, s, id, rot = 0, solid = false) => {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  const c = 0.866;
  [
    [c, 0.5, -c, 0.5, -s, 0],
    [c, -0.5, 0, 1, 0, 0.08],
    [-c, -0.5, 0, 1, 0, 0.3],
  ].forEach(([a, b, d, e, dy, sh], f) => {
    g.save();
    g.transform(a * s, b * s, d * s, e * s, 0, dy);
    g.fillStyle = "#0b0c12";
    g.fillRect(0, 0, 1, 1);
    for (let i = 0; i < 9; i++) {
      const X = (i % 3) / 3 + 0.025,
        Y = Math.floor(i / 3) / 3 + 0.025;
      g.fillStyle = CL[solid ? [1, 3, 0][f] : Math.floor(rnd(i + f * 9, id) * 6)];
      g.beginPath();
      g.roundRect(X, Y, 0.283, 0.283, 0.05);
      g.fill();
      g.fillStyle = "rgba(255,255,255,.22)";
      g.fillRect(X + 0.03, Y + 0.03, 0.22, 0.05);
    }
    if (sh) {
      g.fillStyle = `rgba(0,0,20,${sh})`;
      g.fillRect(0, 0, 1, 1);
    }
    g.restore();
  });
  g.restore();
};
const hungaroring = (q, done) => {
  /* a table of loose stickers under a lamp */
  glow(q, 560, 260, 108, [
    [0, "rgba(120,130,215,.42)"],
    [1, "rgba(26,28,43,0)"],
  ]);
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 12; i++) {
      const x = i * 33 + 1.5,
        y = 477 + j * 33 - ((477 % 33) - 14.5),
        c = CL[Math.floor(rnd(i, j + 40) * 6)],
        a = 0.1 + 0.075 * j;
      q.globalAlpha = a;
      rect(q, x + 1, y + 1, 29, 29, c, 5);
      q.globalAlpha = a * 0.9;
      rect(q, x + 4, y + 3, 23, 3, "#fff", 1.5);
      q.globalAlpha = 1;
    }
  if (done) return;
  for (const [x, y, w] of [
    [46, 566, 36],
    [100, 566, 34],
  ])
    ell(q, x, y, w, 7, "rgba(0,0,12,.55)");
  cube(q, 48, 542, 24, 4);
  cube(q, 92, 543, 23, 9);
  cube(q, 70, 505, 23, 15, 0.06);
  /* the cube taken apart: a cross of six sides */
  at(q, 318, 527, 1, -0.05, (g) => {
    const s = 25;
    for (const [i, j, c] of [
      [0, -1, 5],
      [-1, 0, 4],
      [0, 0, 2],
      [1, 0, 0],
      [2, 0, 3],
      [0, 1, 1],
    ]) {
      const x = -s + i * s - s * 0.5 + s * 0.5,
        y = j * s - s / 2;
      rect(g, x + 1.5, y + 3, s, s, "rgba(0,0,12,.5)", 3);
      rect(g, x, y, s - 0.6, s - 0.6, "#0b0c12", 3);
      for (let k = 0; k < 9; k++) {
        const X = x + 1.8 + (k % 3) * 7.5,
          Y = y + 1.8 + Math.floor(k / 3) * 7.5;
        rect(g, X, Y, 6.5, 6.5, CL[c], 1.4);
        rect(g, X + 1, Y + 0.8, 4.4, 1.2, "rgba(255,255,255,.4)", 0.6);
      }
    }
  });
};
export default hungaroring;
