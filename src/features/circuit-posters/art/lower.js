/* What goes on below the title: each theme's world carried down to the podium. Card units: 396 wide, 620 high.
   The steps start at y 568, 542 and 586 (left, middle, right); once a race is run the photos stand on them,
   so the single figures (`!done`) make room and only the setting stays. */
import { TAU, rnd, layer, lin, rad } from "./kit";
import { at, circ, ell, line, path, poly } from "./shapes";

const H = 621;
const rect = (g, x, y, w, h, c, r = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
const star = (g, x, y, r, c, n = 5, k = 0.42) => {
  g.fillStyle = c;
  g.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = (i * Math.PI) / n - Math.PI / 2,
      m = i % 2 ? r * k : r;
    g.lineTo(x + Math.cos(a) * m, y + Math.sin(a) * m);
  }
  g.closePath();
  g.fill();
};
const bloom = (g, x, y, r, c, m, n = 8) => {
  for (let k = 0; k < n; k++)
    circ(g, x + Math.cos((k * TAU) / n) * r * 0.62, y + Math.sin((k * TAU) / n) * r * 0.62, r * 0.42, c);
  circ(g, x, y, r * 0.42, m);
};

/* ── Suzuka ── */
const koi = (g, a, seed) => {
  ell(g, 5, 9, 46, 11, "rgba(140,60,110,.16)");
  path(
    g,
    "M-12-10C-14-24-4-30 8-26C4-20 2-14 2-10ZM-12 10C-14 24-4 30 8 26C4 20 2 14 2 10ZM16-7C18-14 24-17 30-14L24-5ZM16 7C18 14 24 17 30 14L24 5Z",
    "rgba(255,238,232,.95)",
    "rgba(200,60,80,.45)",
    0.8,
  );
  path(
    g,
    "M34 0C46-13 58-20 70-17C62-8 61-2 63 0C61 2 62 8 70 17C58 20 46 13 34 0Z",
    "rgba(255,240,236,.95)",
    "rgba(200,60,80,.45)",
    0.8,
  );
  for (const k of [-10, -5, 0, 5, 10])
    line(
      g,
      [
        [42, k * 0.3],
        [62, k * 1.2],
      ],
      0.6,
      "rgba(210,70,80,.45)",
    );
  const b = new Path2D("M-42 0C-38-10-22-14-6-13C14-12 28-6 40 0C28 6 14 12-6 13C-22 14-38 10-42 0Z");
  g.save();
  g.clip(b);
  rect(g, -50, -20, 100, 40, "#fffaf6");
  g.fillStyle = a;
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.ellipse(
      -32 + i * 14,
      (rnd(i, seed) - 0.5) * 17,
      7 + 5 * rnd(i, seed + 1),
      5 + 5 * rnd(i, seed + 2),
      rnd(i, seed + 3),
      0,
      TAU,
    );
    g.fill();
  }
  g.strokeStyle = "rgba(150,40,60,.22)";
  g.lineWidth = 0.6;
  for (let i = 0; i < 9; i++)
    for (let j = -2; j < 3; j++) {
      g.beginPath();
      g.arc(-22 + i * 7 + (j % 2 ? 3.5 : 0), j * 5, 3.4, -1.2, 1.2);
      g.stroke();
    }
  g.restore();
  g.strokeStyle = "rgba(170,50,80,.55)";
  g.lineWidth = 1;
  g.stroke(b);
  path(g, "M-28 0H30", null, "rgba(170,50,80,.35)", 1);
  circ(g, -33, -6, 1.7, "#2a1020");
  circ(g, -33, 6, 1.7, "#2a1020");
  path(g, "M-39-5Q-46-8-47-13M-39 5Q-46 8-47 13", null, "#e0788e", 1);
};
const suzuka = (q, done) => {
  q.fillStyle = lin(q, 0, 455, 0, 560, [
    [0, "rgba(246,190,208,0)"],
    [1, "rgba(236,160,190,.75)"],
  ]);
  q.fillRect(0, 455, 396, 170);
  for (let j = 0; j < 12; j++)
    for (let i = -1; i < 11; i++) {
      const x = i * 40 + (j % 2) * 20,
        y = 566 + j * 9;
      [
        [20, "#fff2f5"],
        [17.6, "#eb9db9"],
        [13.4, "#fff2f5"],
        [11, "#f0aec5"],
        [7, "#fff2f5"],
        [4.6, "#e788aa"],
      ].forEach(([r, c]) => circ(q, x, y, r, c));
    }
  q.fillStyle = lin(q, 0, 540, 0, 580, [
    [0, "rgba(240,176,200,1)"],
    [1, "rgba(240,176,200,0)"],
  ]);
  q.fillRect(0, 540, 396, 40);
  q.lineWidth = 1;
  for (const [x, y, r] of [
    [84, 512, 30],
    [84, 512, 44],
    [310, 528, 36],
    [310, 528, 52],
    [214, 498, 16],
    [214, 498, 26],
  ]) {
    q.strokeStyle = "rgba(255,255,255,.75)";
    q.beginPath();
    q.ellipse(x, y, r * 1.35, r * 0.62, 0, 0, TAU);
    q.stroke();
  }
  if (!done) {
    at(q, 84, 514, 0.95, -0.16, (u) => koi(u, "#e23a2e", 3));
    at(q, 312, 530, 0.98, Math.PI + 0.24, (u) => koi(u, "#f0642a", 11));
  }
  for (let i = 0; i < 26; i++)
    at(q, rnd(i, 61) * 396, 482 + rnd(i, 62) * 90, 0.7 + rnd(i, 64) * 0.5, rnd(i, 63) * 6, (u) =>
      path(u, "M0 5C-5 1-4-5-.8-4.600L0-3.400L.8-4.600C4-5 5 1 0 5Z", i % 3 ? "#ff8fb1" : "#fff"),
    );
};

/* ── Silverstone ── */
const silverstone = (q) => {
  q.strokeStyle = "rgba(16,32,107,.07)";
  q.lineWidth = 1;
  for (let j = 0; j < 9; j++) {
    const y = 482 + j * 9;
    q.beginPath();
    q.moveTo(0, y);
    q.lineTo(396, y);
    for (let i = 0; i < 23; i++) {
      const x = i * 18 + (j % 2) * 9;
      q.moveTo(x, y);
      q.lineTo(x, y + 9);
    }
    q.stroke();
  }
  /* platform */
  rect(q, 0, 548, 396, 80, "#c9ccd2");
  rect(q, 0, 548, 396, 3, "#6f7685");
  rect(q, 0, 556, 396, 6, "#ffc72c");
  q.strokeStyle = "rgba(60,70,95,.25)";
  for (let i = -6; i < 14; i++) {
    q.beginPath();
    q.moveTo(198 + (i * 36 - 144) * 0.9, 562);
    q.lineTo(198 + (i * 36 - 144) * 1.5, 621);
    q.stroke();
  }
  for (const y of [578, 598]) {
    q.beginPath();
    q.moveTo(0, y);
    q.lineTo(396, y);
    q.stroke();
  }
  /* the train */
  ell(q, 190, 549, 205, 5, "rgba(10,16,50,.4)");
  const body = new Path2D("M-10 487H330C352 487 366 496 374 512C380 524 381 536 380 546H-10Z");
  q.save();
  q.clip(body);
  q.fillStyle = lin(q, 0, 487, 0, 546, [
    [0, "#f7f8fa"],
    [0.16, "#dfe3ea"],
    [1, "#c3c9d4"],
  ]);
  q.fillRect(-10, 480, 400, 70);
  rect(q, -10, 534, 400, 13, "#10206b");
  rect(q, -10, 531, 400, 3, "#dc241f");
  rect(q, -10, 487, 400, 4, "#8e97a8");
  path(q, "M334 484H390V550H348C344 526 342 504 334 484Z", "#dc241f");
  path(q, "M346 497H362C369 503 373 511 375 522H351C350 513 348 504 346 497Z", "#0f1c36");
  path(q, "M351 499L357 520", null, "rgba(255,255,255,.5)", 2);
  for (let c = 0; c < 3; c++) {
    const x = -6 + c * 114;
    for (const d of [44, 58]) {
      rect(q, x + d, 494, 13, 40, "#dc241f", 2);
      rect(q, x + d + 2.5, 498, 8, 18, "#12203f", 2);
    }
    for (const [a, w] of [
      [4, 35],
      [77, 31],
    ]) {
      rect(q, x + a, 498, w, 19, "#12203f", 4);
      for (let k = 0; k < 3; k++)
        if (rnd(c * 5 + a, k) > 0.3) {
          const X = x + a + 6 + k * 10.5;
          circ(q, X, 508, 3.2, ["#f2c9a5", "#8a5a3c", "#d9a06f"][(k + c) % 3]);
          rect(q, X - 4, 511.5, 8, 6, ["#ffc72c", "#5fb0e6", "#dc241f", "#fff"][(k * 2 + c) % 4], 2);
        }
      path(q, `M${x + a + 6} 515L${x + a + 13} 500`, null, "rgba(255,255,255,.3)", 2.4);
    }
  }
  q.restore();
  q.strokeStyle = "#10206b";
  q.lineWidth = 1.6;
  q.stroke(body);
  circ(q, 371, 539, 3.6, "#fff6c8");
  circ(q, 357, 539, 3, "#fff6c8");
  q.fillStyle = lin(q, 374, 0, 420, 0, [
    [0, "rgba(255,240,150,.75)"],
    [1, "rgba(255,240,150,0)"],
  ]);
  q.beginPath();
  q.moveTo(373, 535);
  q.lineTo(400, 524);
  q.lineTo(400, 556);
  q.lineTo(373, 543);
  q.fill();
  for (const [y, x, l] of [
    [492, 0, 40],
    [503, 0, 26],
    [525, 0, 34],
  ])
    line(
      q,
      [
        [x, y],
        [x + l, y],
      ],
      1.6,
      "rgba(255,255,255,.85)",
    );
};

/* ── Red Bull Ring ── */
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

/* ── Spa ── */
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

/* ── Hungaroring ── */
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
  q.fillStyle = rad(q, 198, 560, 10, 260, [
    [0, "rgba(120,130,215,.42)"],
    [1, "rgba(26,28,43,0)"],
  ]);
  q.fillRect(0, 440, 396, 181);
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

/* ── Monza ── */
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

/* ── Madrid ── */
const madring = (q, done) => {
  const tier = (y, a, w, c0, c1, k) => {
    const Y = (x) => y + a * Math.abs(Math.sin((x + k) / w));
    q.beginPath();
    q.moveTo(0, y - 50);
    for (let x = 0; x <= 396; x += 2) q.lineTo(x, Y(x));
    q.lineTo(396, y - 50);
    q.closePath();
    q.save();
    q.shadowColor = "rgba(40,0,8,.65)";
    q.shadowBlur = 9;
    q.shadowOffsetY = 5;
    q.fillStyle = lin(q, 0, y - 34, 0, y + a, [
      [0, c0],
      [1, c1],
    ]);
    q.fill();
    q.restore();
    q.save();
    q.clip();
    for (let i = 0; i < 30; i++) {
      const x = ((i + 0.5) * w * Math.PI) / 2 - k;
      q.strokeStyle = i % 2 ? "rgba(60,0,12,.45)" : "rgba(255,190,170,.2)";
      q.lineWidth = i % 2 ? 3 : 2;
      q.beginPath();
      q.moveTo(x + (i % 2 ? 3 : -2), y - 32);
      q.quadraticCurveTo(x, y - 14, x, y + a);
      q.stroke();
    }
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 24; i++) circ(q, i * 18 + (j % 2) * 9 - 6, y - 25 + j * 13, 2.7, "#fff0cf");
    q.restore();
    q.strokeStyle = "#e8b64c";
    q.lineWidth = 2.2;
    q.beginPath();
    for (let x = 0; x <= 396; x += 2) q.lineTo(x, Y(x));
    q.stroke();
  };
  tier(628, 10, 17, "#b3182f", "#7c0f22", 4);
  tier(598, 11, 17, "#d5263c", "#96142a", 30);
  tier(566, 11, 17, "#c41c34", "#7f0f24", 12);
  /* a lace shawl falls over the top of it */
  q.fillStyle = "#7c0f22";
  q.beginPath();
  q.moveTo(0, 470);
  for (let i = 0; i < 12; i++) q.quadraticCurveTo(i * 33 + 16.5, 545, i * 33 + 33, 524);
  q.lineTo(396, 470);
  q.fill();
  for (let i = 0; i < 12; i++) {
    const x = i * 33 + 16.5;
    q.strokeStyle = "rgba(232,182,76,.9)";
    q.lineWidth = 1.4;
    q.beginPath();
    q.moveTo(x - 16.5, 524);
    q.quadraticCurveTo(x, 545, x + 16.5, 524);
    q.stroke();
    for (let k = -1; k < 2; k++)
      line(
        q,
        [
          [x + k * 8, 533 - Math.abs(k) * 3],
          [x + k * 8, 543 - Math.abs(k) * 3],
        ],
        1,
        "#e8b64c",
      );
    circ(q, x, 527, 2.4, "#e8b64c");
  }
  if (done) return;
  /* carnation */
  at(q, 76, 512, 1.05, -0.2, (g) => {
    path(g, "M4 10C12 30 24 38 42 44", null, "#2f6b34", 3.4);
    path(
      g,
      "M14 28C26 16 40 20 46 26C36 34 24 36 14 28ZM8 20C-6 24-16 36-16 44C-4 42 6 34 8 20Z",
      "#3f8a42",
      "#24552a",
      1.2,
    );
    for (const [r, n, c] of [
      [25, 13, "#b20f28"],
      [20, 11, "#e0304a"],
      [14, 9, "#f4566a"],
      [8, 7, "#ff8d95"],
    ])
      for (let k = 0; k < n; k++) {
        const a = (k * TAU) / n + r;
        g.save();
        g.rotate(a);
        path(
          g,
          `M0 0C${-r * 0.42} ${-r * 0.5} ${-r * 0.36} ${-r} ${-r * 0.2} ${-r}L${-r * 0.08} ${-r * 0.86}L0 ${-r * 1.05}L${r * 0.1} ${-r * 0.86}L${r * 0.22} ${-r}C${r * 0.36} ${-r} ${r * 0.42} ${-r * 0.5} 0 0Z`,
          c,
          "rgba(90,0,16,.5)",
          0.7,
        );
        g.restore();
      }
  });
  /* castanets */
  at(q, 316, 518, 1.05, 0.12, (g) => {
    path(g, "M-8-28C-30-40-46-24-40-10C-36 0-50 8-44 22M8-28C30-40 44-26 40-14C36-2 50 4 46 20", null, "#e8b64c", 2.6);
    for (const [x, r, f] of [
      [-15, -0.35, 0],
      [15, 0.32, 1],
    ])
      at(g, x, 2, 1, r, (u) => {
        ell(u, 2, 4, 18, 22, "rgba(40,0,8,.5)");
        path(
          u,
          "M-9-24C-4-28 4-28 9-24L10-18C20-12 21 8 12 18C5 25-5 25-12 18C-21 8-20-12-10-18Z",
          "#5a2a12",
          "#2c1206",
          2,
        );
        ell(u, -2, 1, 11, 14, "#8a4a22");
        ell(u, -4, -3, 5, 7, "#b9713a", 0.3);
        circ(u, -4, -20, 1.6, "#1c0a04");
        circ(u, 4, -20, 1.6, "#1c0a04");
        if (f) path(u, "M-6 10Q0 15 7 10", null, "rgba(255,220,170,.45)", 1.4);
      });
    path(g, "M-20-28C-8-36 8-36 20-27", null, "#e4322b", 4);
    path(g, "M0-33C-12-46-20-38-14-32ZM0-33C12-46 20-38 14-32Z", "#e4322b", "#7c0f22", 1.2);
    circ(g, 0, -33, 3, "#ffd36b");
  });
};

/* ── Austin ── */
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

/* ── Mexico City ── */
const rodriguez = (q, done) => {
  const C = ["#ff4f8b", "#ffb020", "#1fc2b4", "#ff6a3c", "#a05bd8", "#ffd23a"];
  const banner = (y, n, off, w, h) => {
    q.strokeStyle = "#ffe9c4";
    q.lineWidth = 1.2;
    q.beginPath();
    for (let x = 0; x <= 396; x += 6) q.lineTo(x, y + 7 * Math.sin((x / 396) * Math.PI));
    q.stroke();
    for (let i = 0; i < n; i++) {
      const x = off + i * (w + 5),
        Z = y + 7 * Math.sin(((x + w / 2) / 396) * Math.PI);
      q.save();
      q.translate(x, Z);
      q.rotate(Math.cos(((x + w / 2) / 396) * Math.PI) * 0.055);
      q.fillStyle = C[(i + (off ? 3 : 0)) % 6];
      q.beginPath();
      q.moveTo(0, 0);
      q.lineTo(w, 0);
      q.lineTo(w, h - 6);
      for (let k = 5; k >= 0; k--) q.arc((k + 0.5) * (w / 6), h - 6, w / 12, 0, Math.PI);
      q.closePath();
      q.fill();
      q.globalCompositeOperation = "destination-out";
      q.fillStyle = "#000";
      const m = w / 2,
        z = h * 0.45;
      if (i % 2) {
        for (let k = 0; k < 8; k++) {
          q.save();
          q.translate(m, z);
          q.rotate((k * TAU) / 8);
          q.beginPath();
          q.ellipse(0, -8.5, 2.4, 5, 0, 0, TAU);
          q.fill();
          q.restore();
        }
        q.beginPath();
        q.arc(m, z, 2, 0, TAU);
        q.fill();
      } else {
        q.beginPath();
        q.ellipse(m, z - 1, 10.5, 10, 0, 0, TAU);
        q.rect(m - 6, z + 6, 12, 7);
        q.fill();
        q.globalCompositeOperation = "source-over";
        q.fillStyle = C[(i + (off ? 3 : 0)) % 6];
        for (const s of [-1, 1]) {
          q.beginPath();
          q.arc(m + s * 4.4, z - 1, 3, 0, TAU);
          q.fill();
        }
        q.beginPath();
        q.moveTo(m, z + 2);
        q.lineTo(m + 2, z + 6);
        q.lineTo(m - 2, z + 6);
        q.fill();
        for (const k of [-3, 0, 3]) q.fillRect(m + k - 0.5, z + 8.5, 1, 4.5);
        q.globalCompositeOperation = "destination-out";
        q.fillStyle = "#000";
      }
      for (const [a, b] of [
        [5, 5],
        [w - 5, 5],
        [5, h - 11],
        [w - 5, h - 11],
      ]) {
        q.beginPath();
        q.moveTo(a, b - 3);
        q.lineTo(a + 3, b);
        q.lineTo(a, b + 3);
        q.lineTo(a - 3, b);
        q.fill();
      }
      for (let k = 0; k < 6; k++) {
        q.beginPath();
        q.arc((k + 0.5) * (w / 6), h - 5, 1.7, 0, TAU);
        q.fill();
      }
      q.globalCompositeOperation = "source-over";
      q.restore();
    }
  };
  q.fillStyle = rad(q, 198, 610, 10, 230, [
    [0, "rgba(255,130,40,.6)"],
    [1, "rgba(255,110,40,0)"],
  ]);
  q.fillRect(0, 440, 396, 181);
  banner(480, 7, 3, 51, 44);
  /* marigold altar */
  for (let i = 0; i < 74; i++) {
    const x = rnd(i, 1) * 404 - 4,
      y = 576 + (i / 74) * 44,
      r = 8 + 5 * rnd(i, 3),
      c = ["#ff9a1c", "#ffb52e", "#f2711c"][i % 3];
    circ(q, x, y + 1.5, r, "rgba(70,10,30,.45)");
    for (const [k, z] of [
      [1, c],
      [0.68, "#ffc64a"],
      [0.36, "#e8641a"],
    ])
      bloom(q, x, y, r * k * 1.05, z, z, 9);
  }
  if (done) return;
  const candle = (x, y, h, c) => {
    q.fillStyle = rad(q, x, y - h - 9, 1, 34, [
      [0, "rgba(255,225,130,.85)"],
      [1, "rgba(255,170,60,0)"],
    ]);
    q.fillRect(x - 34, y - h - 43, 68, 68);
    rect(
      q,
      x - 7,
      y - h,
      14,
      h,
      lin(q, x - 7, 0, x + 7, 0, [
        [0, "#fff6e0"],
        [0.5, c],
        [1, "#c9a878"],
      ]),
      2,
    );
    ell(q, x, y - h, 7, 2, "#fffbe8");
    path(q, `M${x - 7} ${y - h}V${y - h + 9}Q${x - 5} ${y - h + 13} ${x - 3.5} ${y - h + 8}V${y - h + 3}`, "#fffbe8");
    path(
      q,
      `M${x} ${y - h - 19}C${x + 7} ${y - h - 9} ${x + 4} ${y - h - 2} ${x} ${y - h - 2}C${x - 4} ${y - h - 2} ${x - 7} ${y - h - 9} ${x} ${y - h - 19}Z`,
      "#ffb020",
    );
    path(
      q,
      `M${x} ${y - h - 12}C${x + 3.5} ${y - h - 7} ${x + 2} ${y - h - 3} ${x} ${y - h - 3}C${x - 2} ${y - h - 3} ${x - 3.5} ${y - h - 7} ${x} ${y - h - 12}Z`,
      "#fff6c8",
    );
  };
  candle(56, 572, 22, "#ffe3c2");
  candle(98, 572, 14, "#ffd0dc");
  candle(292, 590, 32, "#ffe3c2");
  candle(342, 590, 24, "#ffd0dc");
};

/* ── Las Vegas ── */
const HEART = "M0 5C-9-1-7-8-3.5-8C-1.5-8 0-6.5 0-5C0-6.5 1.5-8 3.5-8C7-8 9-1 0 5Z";
const vegas = (q, done) => {
  /* casino carpet */
  q.fillStyle = lin(q, 0, 468, 0, 621, [
    [0, "rgba(60,14,96,0)"],
    [0.4, "#3c0e60"],
    [1, "#5a0f5c"],
  ]);
  q.fillRect(0, 468, 396, 153);
  q.save();
  q.beginPath();
  q.rect(0, 482, 396, 140);
  q.clip();
  for (let j = 0; j < 4; j++)
    for (let i = -1; i < 6; i++) {
      const x = i * 80 + (j % 2) * 40 + 38,
        y = 500 + j * 40;
      q.globalAlpha = Math.min(1, 0.25 + j * 0.2);
      for (const [r, c] of [
        [38, "#c22a78"],
        [33, "#2a0a4c"],
        [27, "#d98d17"],
        [24, "#4a1070"],
        [15, "#c22a78"],
        [11, "#ffcf5a"],
      ]) {
        q.fillStyle = c;
        q.beginPath();
        q.moveTo(x, y - r * 0.72);
        q.quadraticCurveTo(x + r * 0.24, y - r * 0.16, x + r, y);
        q.quadraticCurveTo(x + r * 0.24, y + r * 0.16, x, y + r * 0.72);
        q.quadraticCurveTo(x - r * 0.24, y + r * 0.16, x - r, y);
        q.quadraticCurveTo(x - r * 0.24, y - r * 0.16, x, y - r * 0.72);
        q.fill();
      }
      q.globalAlpha = 1;
    }
  q.restore();
  for (let i = 0; i < 34; i++) {
    const x = rnd(i, 1) * 396,
      y = 476 + rnd(i, 2) * 70,
      r = 2 + 9 * rnd(i, 3);
    circ(q, x, y, r, ["rgba(255,207,90,.13)", "rgba(255,90,170,.13)", "rgba(110,190,255,.11)"][i % 3]);
  }
  if (done) return;
  /* royal flush */
  ["10", "J", "Q", "K", "A"].forEach((n, i) =>
    at(q, 76, 592, 1.12, (i - 2) * 0.27, (g) => {
      g.save();
      g.shadowColor = "rgba(8,0,24,.6)";
      g.shadowBlur = 7;
      rect(g, -17, -92, 34, 50, "#fff", 4);
      g.restore();
      g.strokeStyle = "#d9b46a";
      g.lineWidth = 1;
      g.beginPath();
      g.roundRect(-15, -90, 30, 46, 3);
      g.stroke();
      g.fillStyle = "#d0142c";
      g.font = '800 14px "Barlow Condensed"';
      g.textAlign = "center";
      g.fillText(n, -9, -76);
      at(g, -9, -68, 0.52, 0, (u) => path(u, HEART, "#d0142c"));
      at(g, 3, -61, 1.35, 0, (u) => path(u, HEART, "#d0142c"));
    }),
  );
  /* roulette */
  at(q, 318, 536, 1, 0, (g) => {
    circ(g, 3, 7, 56, "rgba(8,0,24,.55)");
    circ(
      g,
      0,
      0,
      56,
      rad(g, -16, -18, 4, 74, [
        [0, "#b8672c"],
        [1, "#4a1c0c"],
      ]),
    );
    circ(g, 0, 0, 49, "#e8b64c");
    for (let k = 0; k < 37; k++) {
      g.fillStyle = k ? (k % 2 ? "#c8142b" : "#15131c") : "#0f9a4c";
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, 47, (k * TAU) / 37, ((k + 1) * TAU) / 37);
      g.fill();
    }
    g.strokeStyle = "rgba(255,226,150,.65)";
    g.lineWidth = 0.6;
    for (let k = 0; k < 37; k++) {
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos((k * TAU) / 37) * 47, Math.sin((k * TAU) / 37) * 47);
      g.stroke();
    }
    g.strokeStyle = "#e8b64c";
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(0, 0, 36, 0, TAU);
    g.stroke();
    circ(
      g,
      0,
      0,
      27,
      rad(g, -8, -8, 2, 32, [
        [0, "#c9793a"],
        [1, "#5a2410"],
      ]),
    );
    for (let k = 0; k < 4; k++) {
      g.save();
      g.rotate((k * TAU) / 4 + 0.4);
      line(
        g,
        [
          [0, 0],
          [0, -20],
        ],
        3.4,
        "#ffe08a",
      );
      circ(g, 0, -21, 3.6, "#ffe08a");
      g.restore();
    }
    circ(g, 0, 0, 7.5, "#ffcf5a");
    circ(g, -2, -2, 2.6, "#fff6d0");
    circ(g, -27, -30, 3.6, "#fff");
    circ(g, -28, -31, 1.3, "#dfe6f5");
    path(g, "M-44-26A51 51 0 0 1-6-51", null, "rgba(255,255,255,.5)", 2.4);
  });
};

/* ── Lusail ── */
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

const LOWER = {
  suzuka,
  silverstone,
  red_bull_ring: spielberg,
  spa,
  hungaroring,
  monza,
  madring,
  americas,
  rodriguez,
  vegas,
  losail,
};

/** Lays the lower scene over a finished card; it is painted once per size. */
export const lower = (o, id) => {
  const { g } = o,
    done = o.c.top.length === 3,
    w = g.canvas.width,
    h = g.canvas.height;
  const L = layer(o, `alt-${id}${done ? "-podyum" : ""}`, w, h, (q) => {
    q.scale(w / 396, h / H);
    LOWER[id](q, done);
  });
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(L, 0, 0);
  g.restore();
};
