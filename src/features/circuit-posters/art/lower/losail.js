import { rnd, lin } from "../kit";
import { at, circ, ell, line, path } from "../shapes";
import { rect } from "./shared";

/** A camel in profile, about 66 wide, its feet on y 29. */
const camel = (g, c, far) => {
  path(g, "M-9 4L-6 15L-7 27H-3V29H-10L-11 15L-15 5ZM10 4L10 15L8 27H12V29H5L6 15L4 5Z", far);
  path(
    g,
    "M-26 4C-25-6-17-9-11-10C-6-21 4-21 9-10C13-8 17-8 20-12C23-17 23-24 27-28C29-31 35-31 38-28L42-26L40-23L32-22C30-17 30-9 26-3C23 1 20 3 18 5L19 15L17 27H21V29H14L14 15L10 7Q0 10-12 7L-17 15L-16 27H-12V29H-19L-22 15Z",
    c,
  );
  path(g, "M-25-1Q-30 4-28 12M28-29L27-32", null, c, 1.6);
};
const losail = (q, done) => {
  const G = "#ffd978";
  q.fillStyle = lin(q, 0, 465, 0, 560, [
    [0, "rgba(40,40,110,0)"],
    [1, "rgba(92,70,140,.65)"],
  ]);
  q.fillRect(0, 465, 396, 156);
  for (let i = 0; i < 40; i++)
    circ(q, rnd(i, 1) * 396, 474 + rnd(i, 2) * 46, 0.4 + rnd(i, 3) * 0.8, "rgba(255,240,200,.75)");
  /* the towers of Lusail, far off */
  for (let i = 0; i < 40; i++) {
    const x = i * 10,
      m = Math.exp(-(((x - 205) / 74) ** 2)),
      k = 7 + 35 * m * rnd(i, 5);
    rect(q, x, 548 - k, 7.5, k + 10, "#262a63", 1.5);
    for (let j = 0; j < k / 6; j++)
      if (rnd(i, j + 9) > 0.45) rect(q, x + 1.5 + 3 * rnd(j, i), 550 - k + j * 6, 1.3, 1.7, "rgba(255,217,120,.8)");
  }
  path(
    q,
    "M184 550C176 526 188 512 198 508C194 520 196 536 200 550ZM212 550C220 526 208 512 198 508C202 520 200 536 196 550Z",
    "#3a3f86",
    "rgba(255,217,120,.6)",
    0.8,
  );
  /* dunes: a lit side and a shaded side each */
  const dune = (d, shade, a, b, s) => {
    path(
      q,
      d,
      lin(q, 0, 530, 0, 621, [
        [0, a],
        [1, b],
      ]),
    );
    path(q, shade, s);
  };
  dune(
    "M-5 560C40 548 74 528 108 536C150 546 190 562 250 556C300 550 330 540 402 556V625H-5Z",
    "M108 536C96 552 104 574 150 625H60C80 590 88 556 108 536Z",
    "#8d6a8f",
    "#4a3a78",
    "rgba(24,20,66,.45)",
  );
  dune(
    "M-5 584C50 574 90 582 140 588C200 594 250 566 300 560C340 558 370 572 402 576V625H-5Z",
    "M300 560C286 578 300 600 330 625H230C262 602 276 580 300 560Z",
    "#c08a6e",
    "#5d4478",
    "rgba(30,22,70,.5)",
  );
  for (let k = 0; k < 7; k++)
    path(
      q,
      `M${-5 + k * 8} ${594 + k * 4}Q${80 + k * 10} ${586 + k * 4} ${180 + k * 6} ${597 + k * 4}`,
      null,
      "rgba(255,226,170,.16)",
      1,
    );
  path(q, "M-5 560C40 548 74 528 108 536C150 546 190 562 250 556", null, "rgba(255,226,170,.6)", 1.2);
  path(q, "M140 588C200 594 250 566 300 560C340 558 370 572 402 576", null, "rgba(255,226,170,.75)", 1.4);
  if (done) return;
  /* caravan */
  for (const [x, y, k, r] of [
    [36, 537, 0.56, -0.14],
    [78, 526, 0.6, -0.12],
    [122, 524, 0.6, 0.08],
  ])
    at(q, x, y, k, r, (g) => camel(g, "#15133a", "#0e0d2c"));
  path(q, "M58 522Q62 529 64 523M101 512Q105 518 108 514", null, "#15133a", 0.9);
  at(q, 312, 531, 1.1, 0.03, (g) => {
    ell(g, 0, 29, 26, 3, "rgba(20,14,50,.4)");
    camel(g, "#2a1f55", "#1a1440");
    path(g, "M-15-9C-9-21 6-22 12-9L13 2Q0 5-14 2Z", "#b3243f");
    path(g, "M-15-5Q-1-2 13-5M-14-1Q-1 2 13-1", null, G, 1.3);
    for (const x of [-12, -6, 0, 6, 12]) {
      line(
        g,
        [
          [x, 2.5],
          [x, 7],
        ],
        1.1,
        G,
      );
      circ(g, x, 7.5, 1.2, G);
    }
    path(g, "M38-25Q30-10 14-8M27-25L33-22", null, G, 1);
    circ(g, 33, -27, 0.9, "#fff1c0");
  });
  q.strokeStyle = G;
  circ(q, 350, 495, 13, "rgba(255,240,190,.16)");
  path(q, "M350 485A10 10 0 1 0 360 499A8.6 8.6 0 0 1 350 485Z", "#ffeeb8");
};
export default losail;
