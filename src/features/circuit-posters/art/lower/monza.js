import { rnd, rad } from "../kit";
import { at, circ, line, path } from "../shapes";
import { rect } from "./shared";

const tricolore = (g, w, h, wave) => {
  for (const [i, c] of [
    [0, "#0b8f45"],
    [1, "#fff"],
    [2, "#d5202c"],
  ]) {
    g.fillStyle = c;
    g.beginPath();
    const f = (x) => Math.sin(x / 9 + wave) * 2.6;
    for (let x = 0; x <= w / 3 + 0.4; x += 2) g.lineTo((i * w) / 3 + x, f((i * w) / 3 + x));
    for (let x = w / 3 + 0.4; x >= 0; x -= 2) g.lineTo((i * w) / 3 + x, h + f((i * w) / 3 + x));
    g.fill();
  }
};
const monza = (q, done) => {
  /* smoke, then the grandstand on its feet */
  for (let i = 0; i < 42; i++) {
    const x = rnd(i, 1) * 420 - 12,
      y = 480 + rnd(i, 2) * 76,
      r = 20 + 30 * rnd(i, 3);
    q.fillStyle = rad(q, x, y, 1, r, [
      [0, i % 3 ? "rgba(255,96,72,.2)" : "rgba(255,220,190,.15)"],
      [1, "rgba(255,90,70,0)"],
    ]);
    q.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const flag = (x, y, l, w, k, a) =>
    at(q, x, y, 1, a, (g) => {
      line(
        g,
        [
          [0, 0],
          [0, -l],
        ],
        1.8,
        "#3a0508",
      );
      g.translate(1, -l);
      if (k) {
        tricolore(g, w, w * 0.62, x);
      } else {
        g.fillStyle = "#ffd21f";
        g.beginPath();
        for (let i = 0; i <= w; i += 2) g.lineTo(i, Math.sin(i / 9 + x) * 2.6);
        for (let i = w; i >= 0; i -= 2) g.lineTo(i, w * 0.62 + Math.sin(i / 9 + x) * 2.6);
        g.fill();
        g.fillStyle = "#c4101f";
        g.fillRect(0, w * 0.24, w, w * 0.14);
      }
    });
  if (!done) {
    flag(30, 570, 72, 46, 1, -0.12);
    flag(112, 566, 62, 34, 0, 0.1);
    flag(286, 580, 74, 42, 0, -0.08);
    flag(344, 586, 92, 44, 1, 0.02);
    flag(210, 556, 50, 32, 1, -0.1);
  }
  const row = (y, s, c, n, seed, lit) => {
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * (404 / n) - 4 + (rnd(i, seed) - 0.5) * 7,
        Y = y + rnd(i, seed + 1) * 7;
      path(
        q,
        `M${x - s * 1.5} ${Y + s * 5}C${x - s * 1.6} ${Y + s * 1.2} ${x - s * 0.8} ${Y + s} ${x} ${Y + s}C${x + s * 0.8} ${Y + s} ${x + s * 1.6} ${Y + s * 1.2} ${x + s * 1.5} ${Y + s * 5}Z`,
        c,
      );
      circ(q, x, Y, s, c);
      if (rnd(i, seed + 2) > 0.45)
        for (const k of rnd(i, seed + 3) > 0.5 ? [-1, 1] : [1]) {
          const hx = x + k * s * (1.5 + rnd(i, seed + 4) * 0.7),
            hy = Y - s * (2 + rnd(i, seed + 5));
          line(
            q,
            [
              [x + k * s * 1.1, Y + s * 1.7],
              [x + k * s * 1.75, Y],
              [hx, hy],
            ],
            s * 0.62,
            c,
          );
          circ(q, hx, hy, s * 0.44, c);
        }
      if (rnd(i, seed + 6) > 0.72) {
        rect(q, x - s, Y - s * 0.75, s * 2, s * 0.55, lit, 1);
        rect(q, x - s * 0.2, Y - s * 0.4, s * 1.8, s * 0.3, lit, 1);
      }
      if (rnd(i, seed + 7) > 0.74) {
        const w = s * 2.6;
        for (const [k, z] of [
          [0, "#0b8f45"],
          [1, "#f6efe2"],
          [2, "#d5202c"],
        ])
          rect(q, x - w / 2 + (k * w) / 3, Y + s * 1.25, w / 3, s * 0.6, z);
      }
    }
  };
  row(545, 6.4, "#9c0c18", 21, 5, "#ffd21f");
  row(563, 7.6, "#780711", 17, 25, "#e8303a");
  row(585, 9, "#4f040b", 14, 45, "#ffd21f");
  rect(q, 0, 612, 396, 10, "#4f040b");
};
export default monza;
