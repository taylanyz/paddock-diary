import { TAU, rnd, lin, rad } from "../kit";
import { at, circ, ell, line, path } from "../shapes";
import { glow, rect } from "./shared";

/* Pudong across the river, lanterns above it, a basket of xiaolongbao beside it. */
const shanghai = (q, done) => {
  const Y = "#ffd57a",
    D = "#7c0a14";
  glow(q, 556, 210, 104, [
    [0, "rgba(255,170,70,.55)"],
    [1, "rgba(255,120,50,0)"],
  ]);
  for (let i = 0; i < 34; i++) {
    const x = i * 12 - 4,
      h = 10 + 26 * rnd(i, 7);
    rect(q, x, 562 - h, 10.5, h + 6, "#950d19");
  }
  const T = (d) => path(q, d, "#7c0a14", Y, 1.2);
  T("M206 560V512L212 500L220 500L223 512V560Z");
  rect(q, 211, 504, 8, 5, "#ffb84a");
  T("M232 560V498C232 488 236 482 243 478C247 486 248 494 248 502V560Z");
  path(q, "M234 552C242 530 236 506 243 482M240 556C247 536 243 512 246 494", null, "rgba(255,213,122,.6)", 0.9);
  T("M182 560V524L185 516L187 508L190 500L193 508L195 516L198 524V560Z");
  /* the Oriental Pearl */
  line(
    q,
    [
      [158, 478],
      [158, 500],
    ],
    1.6,
    Y,
  );
  path(q, "M150 562L156 536M166 562L160 536M158 562V506", null, Y, 2.2);
  for (const [y, r] of [
    [503, 4.5],
    [515, 7],
    [541, 10],
  ])
    circ(
      q,
      158,
      y,
      r,
      rad(q, 155, y - 3, 1, r * 1.5, [
        [0, "#ffb0a0"],
        [0.6, "#e23a3a"],
        [1, "#8e0a16"],
      ]),
    );
  for (const [x, a, b] of [
    [207, 515, 555],
    [213, 512, 555],
    [185, 528, 555],
    [192, 522, 555],
  ])
    for (let y = a; y < b; y += 4) rect(q, x, y, 3, 1.4, "rgba(255,213,122,.75)");
  /* waves */
  for (let j = 0; j < 7; j++)
    for (let i = -1; i < 12; i++) {
      const x = i * 38 + (j % 2) * 19,
        y = 574 + j * 9;
      [
        [19, Y],
        [17.4, "#b3121d"],
        [13, Y],
        [11.4, D],
        [7, Y],
        [5.4, "#d8232c"],
      ].forEach(([r, c]) => circ(q, x, y, r, c));
    }
  const cloud = (x, y, k) =>
    at(q, x, y, k, 0, (g) => {
      path(
        g,
        "M-26 6H26M-20 0C-28 0-28-11-19-11C-13-11-13-3-18-4M-12-8C-12-20 4-21 6-11C7-4-2-3-2-8M8-10C14-16 24-11 22-3C20 2 14 0 16-4",
        null,
        Y,
        2,
      );
    });
  cloud(116, 516, 0.8);
  cloud(286, 506, 0.8);
  if (done) return;
  /* lanterns */
  for (const [x, y, k] of [
    [48, 516, 1],
    [96, 502, 0.72],
  ])
    at(q, x, y, k, 0, (g) => {
      g.fillStyle = rad(g, 0, 0, 6, 46, [
        [0, "rgba(255,190,80,.6)"],
        [1, "rgba(255,170,60,0)"],
      ]);
      g.fillRect(-46, -46, 92, 92);
      line(
        g,
        [
          [0, -34],
          [0, -20],
        ],
        1.4,
        Y,
      );
      ell(g, 0, 0, 25, 20, D);
      ell(
        g,
        0,
        0,
        23.6,
        18.8,
        rad(g, -4, -4, 2, 28, [
          [0, "#ff8a5a"],
          [0.5, "#ea2f2c"],
          [1, "#a80d18"],
        ]),
      );
      g.strokeStyle = "rgba(255,213,122,.75)";
      g.lineWidth = 1;
      for (const a of [6, 13, 19]) {
        g.beginPath();
        g.ellipse(0, 0, a, 18.8, 0, 0, TAU);
        g.stroke();
      }
      rect(g, -10, -23, 20, 5, Y, 1.5);
      rect(g, -10, 18, 20, 5, Y, 1.5);
      line(
        g,
        [
          [0, 23],
          [0, 30],
        ],
        1.4,
        Y,
      );
      circ(g, 0, 30, 3, "#e23a3a");
      for (const i of [-3, -1, 1, 3])
        line(
          g,
          [
            [i * 0.6, 32],
            [i, 47],
          ],
          1.4,
          i % 3 ? "#ffb03a" : Y,
        );
    });
  /* xiaolongbao */
  at(q, 316, 552, 1, 0, (g) => {
    for (const [x, s] of [
      [-16, 1],
      [2, -1],
      [18, 1],
    ])
      path(
        g,
        `M${x}-34C${x - 7 * s}-42 ${x + 7 * s}-48 ${x}-56C${x - 5 * s}-62 ${x + 3 * s}-66 ${x}-70`,
        null,
        "rgba(255,240,215,.5)",
        3,
      );
    ell(g, 0, 33, 54, 5, "rgba(60,0,8,.5)");
    rect(g, -48, -6, 96, 38, D, 5);
    rect(
      g,
      -46.5,
      -4.5,
      93,
      35,
      lin(g, -46, 0, 46, 0, [
        [0, "#e9b968"],
        [0.5, "#ffdf9a"],
        [1, "#b97c34"],
      ]),
      4,
    );
    for (let i = 0; i < 18; i++)
      line(
        g,
        [
          [-43 + i * 5.1, 2],
          [-43 + i * 5.1, 23],
        ],
        0.8,
        "rgba(125,70,20,.45)",
      );
    rect(g, -48, 24, 96, 8, "#c98a3c", 2);
    rect(g, -48, 10, 96, 3, "#a5662a");
    ell(g, 0, -6, 48, 12, D);
    ell(g, 0, -6, 46, 10.5, "#c98a3c");
    ell(g, 0, -5, 42, 8.5, "#8a4d1c");
    const bao = (x, y, k) =>
      at(g, x, y, k, 0, (u) => {
        path(u, "M-17 8C-20-6-8-14 0-17C8-14 20-6 17 8C10 13-10 13-17 8Z", "#fff6e6", "#8a4d1c", 1.4);
        for (let i = -4; i < 5; i++)
          path(u, `M0-15Q${i * 2.6}-10 ${i * 3.6} ${3 - Math.abs(i)}`, null, "rgba(160,110,60,.55)", 1);
        ell(u, 0, -15, 3, 1.8, "#e8cfa8");
      });
    bao(-15, -14, 0.85);
    bao(15, -14, 0.85);
    bao(-28, -8, 0.95);
    bao(28, -8, 0.95);
    bao(0, -7, 1.05);
    path(g, "M-46-6A46 10.5 0 0 0 46-6", null, "#e9b968", 4);
  });
};
export default shanghai;
