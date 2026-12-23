import { rnd } from "../kit";
import { at, circ, ell, line, path } from "../shapes";
import { rect, star } from "./shared";

const boot = (g, c, d) => {
  path(
    g,
    "M-19-50C-10-45 6-45 15-51C17-34 13-20 18-10C28-6 43-4 46 6V11H-2C-6 11-8 8-9 5H-12V13H-23V2C-17-14-19-32-19-50Z",
    c,
    "#3a1430",
    2.4,
  );
  path(g, "M-24 11H-10V15H-24ZM-4 9H47V13H-4Z", "#3a1430");
  path(g, "M-14-42C-6-38 4-38 11-43M-15-22C-8-8 10-6 28-1M-2-38C-12-30-10-18-1-12C8-18 10-30-2-38Z", null, d, 1.5);
  star(g, -1, -25, 6, d);
  path(g, "M-19-50L-23-43L-18-38M15-51L19-45L15-39", null, "#3a1430", 2);
};
const americas = (q, done) => {
  /* wood type rule, then the prairie */
  line(
    q,
    [
      [20, 478],
      [376, 478],
    ],
    1.2,
    "rgba(58,20,48,.55)",
  );
  line(
    q,
    [
      [20, 481.5],
      [376, 481.5],
    ],
    2.6,
    "rgba(58,20,48,.55)",
  );
  star(q, 198, 480, 9, "#f3dfb4");
  star(q, 198, 480, 7.4, "#c8452a");
  circ(q, 198, 560, 54, "rgba(240,150,60,.35)");
  circ(q, 198, 560, 42, "rgba(236,120,50,.4)");
  path(q, "M-5 545H28V531H72V540H96V552Q150 548 180 552L262 550V534H318V544H342V527H402V625H-5Z", "#d98a52");
  path(q, "M-5 545H28V531H72V540H96V552M262 550V534H318V544H342V527H402", null, "rgba(120,50,40,.5)", 1.2);
  for (const [a, b] of [
    [30, 72],
    [264, 316],
    [344, 400],
  ])
    for (const y of [539, 545])
      line(
        q,
        [
          [a, y + 2],
          [b, y + 2],
        ],
        1,
        "rgba(120,50,40,.35)",
      );
  path(q, "M-5 566Q70 552 150 568T300 572T402 562V625H-5Z", "#c26a3a");
  path(q, "M-5 588Q90 574 190 588T402 584V625H-5Z", "#8f4330");
  for (let i = 0; i < 46; i++) {
    const x = rnd(i, 1) * 396,
      y = 572 + rnd(i, 2) * 44;
    line(
      q,
      [
        [x, y],
        [x, y - 13],
      ],
      1.2,
      "#4f7a3a",
    );
    for (let k = 0; k < 5; k++) {
      circ(q, x - 1.6, y - 5 - k * 2.4, 1.9 - k * 0.2, "#3b4fb8");
      circ(q, x + 1.6, y - 6 - k * 2.4, 1.9 - k * 0.2, k > 2 ? "#e8ecff" : "#5a72e0");
    }
  }
  if (done) return;
  ell(q, 80, 566, 48, 5, "rgba(58,20,48,.35)");
  at(q, 62, 551, 1.06, 0, (g) => boot(g, "#8f3b22", "#f6cf8a"));
  at(q, 88, 555, 1.1, 0, (g) => boot(g, "#c2532a", "#ffe3a6"));
  /* lasso round a lucky shoe */
  at(q, 318, 528, 1, 0.14, (g) => {
    const rope = "M-46 58C-66 30-64-26-24-42C14-56 58-34 52 6C47 40 8 52-20 40C-34 34-40 22-38 10";
    path(g, rope, null, "#3a1430", 6.4);
    path(g, rope, null, "#d9a55a", 4);
    g.setLineDash([2.4, 3.6]);
    path(g, rope, null, "#8a5a24", 3);
    g.setLineDash([]);
    const shoe = "M-15 24C-32 8-28-28 0-28C28-28 32 8 15 24";
    path(g, shoe, null, "#3a1430", 16.5);
    path(g, shoe, null, "#8d97a6", 12.5);
    path(g, shoe, null, "#cfd6df", 4);
    for (const [x, y] of [
      [-21, 9],
      [-22, -6],
      [-14, -20],
      [14, -20],
      [22, -6],
      [21, 9],
    ])
      rect(g, x - 1.6, y - 2.4, 3.2, 4.8, "#3a1430", 1);
    star(g, 0, 0, 10, "#c8452a");
  });
};
export default americas;
