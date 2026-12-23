import { TAU, rnd, lin, rad } from "../kit";
import { at, circ, ell, path, poly } from "../shapes";
import { rect } from "./shared";

/* Dilmun on the shore: the fort, the tree of life, a painted jar and the pearl. */
const bahrain = (q, done) => {
  q.fillStyle = lin(q, 0, 478, 0, 560, [
    [0, "rgba(255,190,120,0)"],
    [1, "rgba(255,196,128,.5)"],
  ]);
  q.fillRect(0, 478, 396, 90);
  circ(q, 198, 534, 34, "rgba(255,226,170,.35)");
  circ(q, 198, 534, 26, "rgba(255,236,190,.55)");
  /* the fort */
  path(
    q,
    "M-4 552V526H12V518H18V526H24V518H30V526H40V508H46V514H52V508H58V514H64V508H70V526H92V519H98V526H104V519H110V526H132V552Z",
    "#8a4526",
  );
  path(q, "M40 526V508H46V514H52V508H58V514H64V508H70V526", null, "rgba(255,220,170,.5)", 1.2);
  for (const x of [10, 27, 55, 84, 104]) path(q, `M${x - 3} 545V537A3 3 0 0 1 ${x + 3} 537V545Z`, "#54240f");
  /* the tree of life */
  path(
    q,
    "M268 552C274 538 270 528 262 518M269 540C278 528 288 526 296 516M270 532C272 520 280 512 278 506M268 536C258 528 252 528 246 522",
    null,
    "#54240f",
    4,
  );
  for (let i = 0; i < 46; i++) {
    const a = rnd(i, 1) * TAU,
      k = Math.sqrt(rnd(i, 2));
    ell(
      q,
      271 + Math.cos(a) * 36 * k,
      511 + Math.sin(a) * 13 * k,
      7,
      4,
      ["#6d7434", "#87893f", "#565f2a"][i % 3],
      rnd(i, 3) * 3,
    );
  }
  /* dunes, then the sea */
  path(
    q,
    "M-4 550Q60 540 130 549T268 548T400 541V625H-4Z",
    lin(q, 0, 541, 0, 590, [
      [0, "#e0a467"],
      [1, "#b86a3c"],
    ]),
  );
  path(q, "M-4 550Q60 540 130 549T268 548T400 541", null, "#ffdba6", 1.4);
  for (let k = 0; k < 4; k++)
    path(q, `M${-4 + k * 40} ${560 + k * 5}q50 -8 100 0t100 0`, null, "rgba(120,55,25,.28)", 1);
  path(q, "M-4 584Q50 578 100 584T200 584T300 584T400 582V625H-4Z", "#2c7f88");
  for (let j = 0; j < 4; j++)
    for (let i = -1; i < 14; i++)
      path(q, `M${i * 32 + (j % 2) * 16} ${591 + j * 8}q8 -6 16 0t16 0`, null, "rgba(255,236,205,.45)", 1.3);
  if (done) return;
  at(q, 74, 526, 1, 0, (g) => {
    ell(g, 4, 41, 30, 5, "rgba(60,20,5,.4)");
    const b = "M-10-38H10C10-30 14-28 22-20C32-10 30 14 14 40H-14C-30 14-32-10-22-20C-14-28-10-30-10-38Z";
    path(
      g,
      b,
      lin(g, -28, 0, 28, 0, [
        [0, "#f0d3a2"],
        [0.4, "#e8bd84"],
        [1, "#a86a3e"],
      ]),
      "#5c2a17",
      1.8,
    );
    g.save();
    g.clip(new Path2D(b));
    for (const [y, h] of [
      [-17, 3],
      [14, 3],
      [25, 2],
    ])
      rect(g, -34, y, 68, h, "#7a2f18");
    for (let i = -4; i < 5; i++) {
      poly(
        g,
        [
          [i * 9 - 4.5, 13],
          [i * 9, 1],
          [i * 9 + 4.5, 13],
        ],
        "#b3432a",
      );
      poly(
        g,
        [
          [i * 9, -12],
          [i * 9 + 4, -7],
          [i * 9, -2],
          [i * 9 - 4, -7],
        ],
        "#2c6f78",
      );
    }
    g.restore();
    rect(g, -14, -43, 28, 7, "#d9a56a", 3);
    path(g, "M-11-34C-22-34-26-26-22-19M11-34C22-34 26-26 22-19", null, "#8f4729", 3.4);
    path(g, "M-19-12Q-23 4-15 22", null, "rgba(255,248,225,.6)", 3);
  });
  at(q, 315, 556, 1.05, 0.03, (g) => {
    ell(g, 0, 24, 48, 6, "rgba(20,40,45,.45)");
    const fan = (fy, s, a, b) => {
      path(
        g,
        `M-44 ${8 * s}C-46 ${-22 * s} -24 ${-42 * s} 0 ${-42 * s}C24 ${-42 * s} 46 ${-22 * s} 44 ${8 * s}Q0 ${fy} -44 ${8 * s}Z`,
        a,
        "#5c2a17",
        1.6,
      );
      for (let i = -4; i < 5; i++)
        path(g, `M${i * 3} ${6 * s}Q${i * 7} ${-20 * s} ${i * 9.4} ${-(39 - i * i * 1.3) * s}`, null, b, 1.1);
    };
    fan(
      14,
      1,
      lin(g, 0, -42, 0, 10, [
        [0, "#cdb8b4"],
        [0.5, "#f7e6df"],
        [1, "#e6c3c6"],
      ]),
      "rgba(150,90,90,.4)",
    );
    path(g, "M-46 8C-40 30-20 28 0 28C20 28 40 30 46 8Q0 24-46 8Z", "#a98d85", "#5c2a17", 1.6);
    path(g, "M-42 9Q0 0 42 9Q0 26-42 9Z", "#fbeeea", "#8f6a62", 1);
    g.fillStyle = rad(g, 0, 2, 2, 26, [
      [0, "rgba(255,255,240,.95)"],
      [1, "rgba(255,255,240,0)"],
    ]);
    g.fillRect(-28, -26, 56, 56);
    circ(
      g,
      0,
      4,
      10.5,
      rad(g, -3, 0, 1, 13, [
        [0, "#fff"],
        [0.55, "#f3e9ee"],
        [1, "#b9a5b5"],
      ]),
    );
    circ(g, -3.5, 0.5, 2.5, "#fff");
  });
};
export default bahrain;
