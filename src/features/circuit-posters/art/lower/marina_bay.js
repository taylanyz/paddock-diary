import { TAU, rnd } from "../kit";
import { at, circ, ell, line, path, poly } from "../shapes";
import { glow, rect, bloom } from "./shared";

/* Garden city: supertrees at dusk over Peranakan tiles, an orchid and an opened durian. */
const singapore = (q, done) => {
  glow(q, 540, 190, 88, [
    [0, "rgba(255,120,190,.38)"],
    [1, "rgba(20,80,100,0)"],
  ]);
  const tree = (x, y, s, c) => {
    const T = y - 58 * s;
    for (let k = -3; k < 4; k++)
      path(
        q,
        `M${x + k * 1.5 * s} ${y}C${x + k * 0.8 * s} ${y - 28 * s} ${x + k * 1.6 * s} ${T + 14 * s} ${x + k * 8 * s} ${T}`,
        null,
        c,
        1.7 * s,
      );
    path(
      q,
      `M${x - 26 * s} ${T - 1}Q${x} ${T + 9 * s} ${x + 26 * s} ${T - 1}M${x - 18 * s} ${T + 5 * s}Q${x} ${T + 13 * s} ${x + 18 * s} ${T + 5 * s}`,
      null,
      c,
      1.4 * s,
    );
    for (let k = -5; k < 6; k++) {
      line(
        q,
        [
          [x + k * 3.6 * s, T + 4 * s],
          [x + k * 5 * s, T - 5 * s],
        ],
        1 * s,
        c,
      );
      circ(q, x + k * 5 * s, T - 5 * s, 1.5 * s, "#ffe9a0");
    }
    for (let k = 0; k < 6; k++)
      circ(q, x + (rnd(k, x) - 0.5) * 7 * s, y - (8 + k * 7) * s, 1.3 * s, ["#7cf0c0", "#ffb0dc"][k % 2]);
  };
  tree(152, 562, 0.9, "#c04a9a");
  tree(247, 562, 0.98, "#a53f9c");
  tree(200, 562, 1.24, "#e0609c");
  path(q, "M156 526Q198 537 244 524", null, "#ffe9a0", 1.6);
  for (let i = 0; i < 26; i++) {
    const x = i * 16 - 4;
    circ(q, x, 564 + 4 * rnd(i, 1), 11 + 6 * rnd(i, 2), i % 2 ? "#0f5a4e" : "#147060");
  }
  /* tiles */
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 12; i++) {
      const x = i * 33,
        y = 562 + j * 33,
        a = (i + j) % 2;
      q.save();
      q.beginPath();
      q.rect(x, y, 33, 33);
      q.clip();
      rect(q, x, y, 33, 33, a ? "#fff3dc" : "#9adfd0");
      for (const [X, Y] of [
        [x, y],
        [x + 33, y],
        [x, y + 33],
        [x + 33, y + 33],
      ]) {
        circ(q, X, Y, 11, "#0f7f7a");
        circ(q, X, Y, 8, "#ffcf5a");
        circ(q, X, Y, 4.5, "#e0527f");
      }
      bloom(q, x + 16.5, y + 16.5, 11, a ? "#e0527f" : "#ff8fb0", "#ffcf5a", 8);
      for (let k = 0; k < 4; k++) {
        const t = (k * TAU) / 4;
        ell(q, x + 16.5 + Math.cos(t) * 13, y + 16.5 + Math.sin(t) * 13, 3.4, 1.8, "#2f9e6a", t);
      }
      q.restore();
      q.strokeStyle = "rgba(10,61,73,.6)";
      q.lineWidth = 0.9;
      q.strokeRect(x, y, 33, 33);
    }
  rect(q, 0, 559, 396, 4, "#ffcf5a");
  if (done) return;
  /* orchids */
  const orchid = (x, y, k, r) =>
    at(q, x, y, k, r, (g) => {
      const P = "M0 0C-9-6-10-18 0-24C10-18 9-6 0 0Z";
      for (const a of [0, 2.2, -2.2])
        at(g, 0, 0, 1, a, (u) => {
          path(u, P, "#d978d8", "#7a2a86", 1);
          path(u, "M0-3V-20", null, "rgba(122,42,134,.5)", 0.8);
        });
      for (const a of [1.15, -1.15])
        at(g, 0, 0, 1.12, a, (u) => {
          path(u, "M0 0C-14-4-15-20 0-24C15-20 14-4 0 0Z", "#f0a4ec", "#7a2a86", 1);
          for (const s of [-5, 0, 5]) path(u, `M0-3Q${s}-10 ${s}-18`, null, "rgba(160,60,170,.45)", 0.8);
        });
      path(g, "M-4 0C-13 4-11 14-5 14C-4 20 4 20 5 14C11 14 13 4 4 0Z", "#a51f8a", "#5a0f52", 1);
      ell(g, 0, 5, 3, 4.5, "#ffcf5a");
      circ(g, 0, -1, 3, "#fff3dc");
    });
  path(q, "M34 566C44 540 66 526 88 508C98 500 106 492 112 484", null, "#0a3d2a", 5);
  path(q, "M34 566C44 540 66 526 88 508C98 500 106 492 112 484", null, "#3f9a4e", 3);
  path(
    q,
    "M36 562C20 552 16 530 22 512C36 524 42 542 36 562ZM40 562C58 560 82 566 94 554C78 542 54 546 40 562Z",
    "#2f8a4a",
    "#0a3d2a",
    1.3,
  );
  orchid(50, 520, 0.9, -0.35);
  orchid(82, 532, 0.92, 0.35);
  orchid(92, 499, 0.72, 0.3);
  ell(q, 109, 486, 4, 6, "#d978d8", 0.7);
  ell(q, 116, 479, 3, 4.5, "#e9a0e4", 0.7);
  /* durian */
  at(q, 316, 542, 1.05, -0.08, (g) => {
    ell(g, 2, 38, 50, 6, "rgba(4,30,36,.5)");
    path(g, "M-4-36C-4-46 2-50 8-52L13-47C8-44 6-42 5-35Z", "#8a5a2a", "#3a2a10", 1.4);
    const sp = [];
    for (let i = 0; i < 52; i++) {
      const a = (i / 52) * TAU,
        r = i % 2 ? 1 : 1.17;
      sp.push([Math.cos(a) * 43 * r, Math.sin(a) * 34 * r]);
    }
    poly(g, sp, "#3a4a10");
    poly(
      g,
      sp.map(([x, y]) => [x * 0.96, y * 0.96]),
      "#9aa83a",
    );
    for (let i = 0; i < 90; i++) {
      const a = rnd(i, 1) * TAU,
        k = Math.sqrt(rnd(i, 2)) * 0.95,
        x = Math.cos(a) * 41 * k,
        y = Math.sin(a) * 32 * k;
      poly(
        g,
        [
          [x - 3.4, y + 3],
          [x, y - 4],
          [x + 3.4, y + 3],
        ],
        i % 2 ? "#7f8d2a" : "#b5c24c",
      );
    }
    path(g, "M-30 4C-26-20 8-26 28-8C32 8 20 24 0 25C-18 25-30 18-30 4Z", "#fff6d8", "#5a6418", 2);
    for (const [x, y, a, b, r] of [
      [-13, 5, 13, 9, -0.4],
      [9, -6, 14, 8.5, 0.25],
      [10, 12, 13, 7.5, -0.15],
    ]) {
      ell(g, x, y, a + 1.4, b + 1.4, "#c98a1c", r);
      ell(g, x, y, a, b, "#ffd23f", r);
      ell(g, x - 3, y - 3, a * 0.5, b * 0.3, "rgba(255,255,230,.75)", r);
    }
  });
};
export default singapore;
