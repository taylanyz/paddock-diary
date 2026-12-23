import { rnd } from "../kit";
import { at, circ, ell, line, path, poly } from "../shapes";
import { rect } from "./shared";

const spielberg = (q, done) => {
  const K = "#1b1512",
    y = (x) => 494 + 7 * Math.sin(x / 52 + 0.4);
  for (let k = 0; k < 5; k++) {
    q.strokeStyle = K;
    q.lineWidth = 0.9;
    q.beginPath();
    for (let x = 0; x <= 396; x += 6) q.lineTo(x, y(x) + (k - 2) * 5.4);
    q.stroke();
  }
  [
    [30, 1],
    [58, -1],
    [80, 0],
    [118, 2],
    [142, 1],
    [166, -1],
    [206, 0],
    [230, -2],
    [254, 1],
    [294, 2],
    [318, 0],
    [342, -1],
    [372, 1],
  ].forEach(([x, n], i) => {
    const Y = y(x) + n * 5.4,
      up = n > 0 ? -1 : 1;
    ell(q, x, Y, 4.3, 3.1, K, -0.35);
    line(
      q,
      [
        [x - up * 3.6, Y],
        [x - up * 3.6, Y + up * 21],
      ],
      1.4,
      K,
    );
    if (i % 3 === 2) path(q, `M${x - up * 3.6} ${Y + up * 21}q8 ${-up * 3} 6 ${-up * 12}`, null, K, 1.6);
  });
  for (const x of [100, 188, 276, 360])
    line(
      q,
      [
        [x, y(x) - 11],
        [x, y(x) + 11],
      ],
      1.3,
      K,
    );
  /* the valley, engraved */
  const R = [
    [-10, 566],
    [26, 540],
    [48, 554],
    [92, 520],
    [128, 548],
    [160, 532],
    [200, 556],
    [238, 528],
    [272, 552],
    [316, 514],
    [350, 546],
    [374, 534],
    [410, 560],
  ];
  poly(q, [...R, [410, 630], [-10, 630]], "#e3d3ae");
  R.forEach(([x, Y], i) => {
    const n = R[i + 1];
    if (!n) return;
    for (let k = 0; k < 9; k++) {
      const f = k / 9,
        a = x + (n[0] - x) * f,
        b = Y + (n[1] - Y) * f;
      if (n[1] > Y)
        line(
          q,
          [
            [a, b + 2],
            [a - 7 - 5 * rnd(k, i), b + 20 + 14 * rnd(k, i + 3)],
          ],
          0.7,
          "rgba(60,42,24,.5)",
        );
    }
    if (Y < 541)
      poly(
        q,
        [
          [x, Y],
          [x + 11, Y + 10],
          [x + 4, Y + 8],
          [x, Y + 14],
          [x - 5, Y + 8],
          [x - 11, Y + 10],
        ],
        "#fffdf6",
      );
  });
  line(q, R, 1.5, K);
  path(q, "M-10 572Q60 552 140 574T290 580T410 570V630H-10Z", "#8fa05e", K, 1.3);
  for (let i = 0; i < 150; i++) {
    const x = rnd(i, 1) * 396,
      Y = 576 + rnd(i, 2) * 44;
    line(
      q,
      [
        [x, Y],
        [x + 1.5, Y - 4],
      ],
      0.7,
      "rgba(40,56,24,.55)",
    );
  }
  const fir = (x, Y, s) => {
    for (const k of [0, 1, 2])
      poly(
        q,
        [
          [x, Y - s * (2.1 - k * 0.45)],
          [x + s * (0.36 + k * 0.15), Y - s * (1.15 - k * 0.5)],
          [x - s * (0.36 + k * 0.15), Y - s * (1.15 - k * 0.5)],
        ],
        "#38502f",
      );
  };
  for (const [x, Y, s] of [
    [8, 572, 15],
    [20, 568, 11],
    [128, 572, 13],
    [141, 570, 9],
    [262, 580, 13],
    [382, 576, 15],
    [368, 577, 10],
  ])
    fir(x, Y, s);
  if (done) return;
  at(q, 66, 566, 1.25, 0, (g) => {
    rect(g, 2, -15, 27, 16, "#fffdf6");
    poly(
      g,
      [
        [-1, -14],
        [6, -25],
        [28, -25],
        [33, -14],
      ],
      "#b3202c",
    );
    rect(g, -9, -30, 12, 31, "#fffdf6");
    poly(
      g,
      [
        [-11, -29],
        [-3, -54],
        [5, -29],
      ],
      K,
    );
    circ(g, -3, -21, 3, K);
    circ(g, -3, -21, 2, "#ffe9a8");
    line(
      g,
      [
        [-3, -60],
        [-3, -53],
      ],
      1.2,
      K,
    );
    line(
      g,
      [
        [-5, -58],
        [-1, -58],
      ],
      1.2,
      K,
    );
    for (const x of [8, 16, 24]) rect(g, x, -10, 3.4, 7, K, 1.6);
    g.strokeStyle = K;
    g.lineWidth = 1;
    g.strokeRect(-9, -30, 12, 31);
    g.strokeRect(3, -15, 26, 16);
  });
  at(q, 316, 582, 1.75, 0, (g) => {
    ell(g, 0, 1, 17, 2.4, "rgba(30,40,10,.35)");
    path(
      g,
      "M-14-13H8Q12-13 12-9V-3L11 1H8L7-3H-8L-9 1H-12L-13-4Q-15-8-14-13ZM10-17L20-14L19-7L13-6L8-10Z",
      "#fffdf6",
      K,
      0.9,
    );
    path(g, "M-10-13H-1Q-2-6-7-6T-10-13ZM4-12H9V-6Q5-6 4-12Z", K);
    circ(g, 16, -12, 0.9, K);
    path(g, "M17-10H21V-6H17Z", "#e79a8c");
    path(g, "M11-17Q10-21 13-21M16-15Q18-19 20-18", null, K, 1.1);
    circ(g, 12, -4, 2.3, "#d99a1c");
    path(g, "M-14-12Q-18-8-16-2", null, K, 1);
  });
};
export default spielberg;
