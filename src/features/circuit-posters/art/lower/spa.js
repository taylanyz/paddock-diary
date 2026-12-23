import { rnd } from "../kit";
import { at, circ, line, path } from "../shapes";
import { rect } from "./shared";

const spa = (q, done) => {
  q.save();
  q.beginPath();
  q.rect(12, 372, 372, 236);
  q.clip();
  for (let j = 0; j < 26; j++)
    for (let i = 0; i < 48; i++) {
      const y = 480 + j * 5.5,
        r = Math.max(0, (y - 478) / 130) * 3.1;
      circ(q, 12 + i * 8 + (j % 2) * 4, y, r, "rgba(240,120,20,.62)");
    }
  for (let i = 0; i < 9; i++) {
    const x = 10 + i * 48,
      r = 20 + 9 * rnd(i, 4);
    circ(q, x, 612, r + 2.4, "#111");
  }
  for (let i = 0; i < 9; i++) circ(q, 10 + i * 48, 612, 20 + 9 * rnd(i, 4), "#fff");
  q.restore();
  if (done) return;
  /* frites */
  at(q, 76, 516, 0.96, -0.1, (g) => {
    for (let i = 0; i < 13; i++) {
      const x = -20 + (i % 7) * 6.6 + (i > 6 ? 3 : 0),
        l = 22 + 15 * rnd(i, 3);
      g.save();
      g.translate(x, -4);
      g.rotate((x / 20) * 0.32 + (rnd(i, 5) - 0.5) * 0.25);
      rect(g, -3.5, -l, 7, l + 8, i % 2 ? "#ffd84a" : "#ffc21c", 1);
      g.strokeStyle = "#111";
      g.lineWidth = 1.7;
      g.strokeRect(-3.5, -l, 7, l + 8);
      g.restore();
    }
    path(g, "M-25-6L25-6L12 44H-12Z", "#fff", "#111", 2.6);
    g.save();
    g.clip(new Path2D("M-25-6L25-6L12 44H-12Z"));
    for (const [x, c] of [
      [-22, "#111"],
      [-6, "#ffd21f"],
      [10, "#e4322b"],
    ])
      rect(g, x, -6, 11, 60, c);
    g.restore();
    path(g, "M-25-6L25-6L12 44H-12Z", null, "#111", 2.6);
    path(g, "M-14-10C-12-18-2-16 0-20C4-14 14-16 13-8C10-2-10-2-14-10Z", "#fffbe6", "#111", 2);
  });
  /* waffle */
  at(q, 318, 532, 1.12, 0.12, (g) => {
    rect(g, -36, -21, 74, 46, "#111", 9);
    rect(g, -34, -24, 70, 45, "#e79a35", 8);
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++) {
        rect(g, -29 + i * 12.6, -19 + j * 13, 9.6, 10, "#a85a14", 2);
        rect(g, -27.5 + i * 12.6, -17 + j * 13, 8, 8, "#c97a22", 2);
      }
    g.strokeStyle = "#111";
    g.lineWidth = 2.6;
    g.beginPath();
    g.roundRect(-34, -24, 70, 45, 8);
    g.stroke();
    path(g, "M-20-14C-26-28-10-32-6-36C-4-44 8-44 9-36C20-36 28-24 20-14C10-6-10-6-20-14Z", "#fff", "#111", 2.4);
    path(g, "M-10-20Q0-14 12-21M-3-30Q3-27 8-30", null, "#b9c4d6", 1.8);
    path(g, "M2-49C8-55 17-49 13-41C10-36 4-35 1-37C-4-41-2-47 2-49Z", "#e4322b", "#111", 2.2);
    path(g, "M3-49L-2-55M4-50L8-56", null, "#1e8f3f", 2.4);
  });
  for (const [x, y, a] of [
    [128, 496, 0.5],
    [133, 512, 0.1],
    [262, 508, 2.7],
    [259, 524, 3.1],
  ])
    line(
      q,
      [
        [x, y],
        [x + Math.cos(a) * 11, y - Math.sin(a) * 11],
      ],
      2.6,
      "#111",
    );
};
export default spa;
