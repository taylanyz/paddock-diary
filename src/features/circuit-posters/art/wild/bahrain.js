import { TAU, rnd, kit, layer, paint, rope, lin, rad } from "../kit";
import { circ, ell, poly, line, path, at } from "../shapes";
import { lower } from "../lower/index";

/* Bahrain: the lap cut into a round Dilmun stamp seal, some 4000 years old. The figures are a mask, the light moves over it. */
const theme = {
  cls: "u-muhur",
  title: "<b>Bahrain</b><small>International Circuit, Sakhir</small>",
  sub: () => "5,412 km, 15 viraj",
  flat: 1,
  fit: 1,
  tilt: 1,
  box: [0.247, 0.245, 0.506, 0.211],
  ground: "#8c3f22",
  ink: "#fff1d8",
  full(o) {
    const K = kit(o, 400),
      { g, h, E, t } = K,
      X = 198,
      Y = 212,
      R = 138,
      d = g.getTransform().a,
      PW = Math.round(396 * d),
      PH = Math.round(h * d);
    const cut = (q, p, w = 1) => {
      q.globalCompositeOperation = "destination-out";
      line(q, p, w, "#000");
      q.globalCompositeOperation = "source-over";
    };
    const gazelle = (q, x, y, s, f) =>
      at(q, x, y, s * f, 0, (q) => {
        path(
          q,
          "M-17 -3C-10 -9 3 -8 9 -8C12 -12 13 -17 15 -21L19 -23L27 -18L26 -15L20 -14C19 -8 18 -2 13 1C5 4 -7 3 -14 4C-18 3 -20 0 -17 -3Z",
          "#000",
        );
        for (const p of [
          [
            [12, -1],
            [19, 5],
            [16, 13],
          ],
          [
            [8, 1],
            [11, 9],
            [6, 14],
          ],
          [
            [-14, 1],
            [-20, 8],
            [-16, 16],
          ],
          [
            [-10, 2],
            [-9, 10],
            [-14, 16],
          ],
        ])
          line(q, p, 2.3, "#000");
        path(q, "M16 -21Q11 -32 0 -31M18 -22Q17 -34 7 -38", "", "#000", 2);
        path(q, "M-17 -2Q-23 -4 -22 -9", "", "#000", 1.8);
        line(
          q,
          [
            [15, -20],
            [10, -20],
          ],
          1.8,
          "#000",
        );
        for (let i = 0; i < 5; i++)
          cut(
            q,
            [
              [-9 + i * 4, -5],
              [-11 + i * 4, 1],
            ],
            0.75,
          );
        cut(
          q,
          [
            [20.4, -18.6],
            [20.5, -18.6],
          ],
          1.5,
        );
      });
    const man = (q, x, y, s, f, sit) =>
      at(q, x, y, s * f, 0, (q) => {
        path(q, "M-3.6 -31A4.4 4.4 0 1 1 4 -29L6.6 -27.4L3.6 -26L3 -21.6L-1.4 -23Z", "#000");
        path(q, "M-7 -20H6L3 -8H-4Z", "#000");
        if (sit) {
          path(q, "M-5 -9L4 -9L13 -5L12 1L4 2L-6 1Z", "#000");
          line(
            q,
            [
              [11, -2],
              [11, 11],
              [15, 11],
            ],
            3,
            "#000",
          );
          path(q, "M-8 2H4V11H1V5H-5V11H-8Z", "#000");
          line(
            q,
            [
              [4, -18],
              [10, -13],
              [16, -17],
            ],
            2.2,
            "#000",
          );
          for (let i = 0; i < 3; i++)
            cut(
              q,
              [
                [-3 + i * 4.4, -8],
                [-1 + i * 4.4, 1],
              ],
              0.8,
            );
        } else {
          path(q, "M-4.4 -9H4L7 10H-8Z", "#000");
          for (let i = 0; i < 4; i++)
            cut(
              q,
              [
                [-7, -4.6 + i * 4],
                [7, -4.6 + i * 4],
              ],
              0.9,
            );
          line(
            q,
            [
              [-4, 10],
              [-4, 14],
              [-1, 14],
            ],
            2.4,
            "#000",
          );
          line(
            q,
            [
              [3, 10],
              [3, 14],
              [6, 14],
            ],
            2.4,
            "#000",
          );
          line(
            q,
            [
              [5, -18],
              [11, -13],
              [12, -20],
            ],
            2.2,
            "#000",
          );
          line(
            q,
            [
              [-6, -18],
              [-10, -11],
              [-6, -7],
            ],
            2.2,
            "#000",
          );
        }
        cut(
          q,
          [
            [1, -29.6],
            [1.1, -29.6],
          ],
          1.3,
        );
        cut(
          q,
          [
            [-3, -20],
            [1, -9],
          ],
          0.8,
        );
      });
    const palm = (q, x, y, s) =>
      at(q, x, y, s, 0, (q) => {
        path(q, "M-2.4 0L-1.4 -30H1.4L2.4 0Z", "#000");
        for (let i = 0; i < 8; i++)
          cut(
            q,
            [
              [-2.4, -3 - i * 3.4],
              [0, -1.6 - i * 3.4],
              [2.4, -3 - i * 3.4],
            ],
            0.7,
          );
        for (const [a, b, c, e] of [
          [-8, -40, -17, -30],
          [8, -40, 17, -30],
          [-9, -46, -17, -40],
          [9, -46, 17, -40],
          [-4, -49, -9, -51],
          [4, -49, 9, -51],
        ])
          path(q, `M0 -30Q${a} ${b} ${c} ${e}`, "", "#000", 2.1);
        line(
          q,
          [
            [0, -30],
            [0, -50],
          ],
          2,
          "#000",
        );
        for (const s of [-1, 1]) {
          circ(q, s * 4.6, -26, 2.2, "#000");
          circ(q, s * 3.4, -22.4, 1.8, "#000");
        }
        line(
          q,
          [
            [-7, 0],
            [7, 0],
          ],
          2,
          "#000",
        );
      });
    const fish = (q, x, y, s, f) =>
      at(q, x, y, s * f, 0, (q) => {
        path(q, "M-9 0Q0 -7 10 0Q0 7 -9 0ZM-8 0L-14 -5V5Z", "#000");
        for (const a of [-3, 0, 3])
          cut(
            q,
            [
              [a, -2.6],
              [a, 2.6],
            ],
            0.7,
          );
        cut(
          q,
          [
            [6.4, -0.6],
            [6.5, -0.6],
          ],
          1.3,
        );
      });
    const sunStar = (q, x, y, r) => {
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8;
        poly(
          q,
          [
            [x + Math.cos(a - 0.28) * r * 0.42, y + Math.sin(a - 0.28) * r * 0.42],
            [x + Math.cos(a) * r, y + Math.sin(a) * r],
            [x + Math.cos(a + 0.28) * r * 0.42, y + Math.sin(a + 0.28) * r * 0.42],
          ],
          "#000",
        );
      }
      q.globalCompositeOperation = "destination-out";
      circ(q, x, y, r * 0.4, "#000");
      q.globalCompositeOperation = "source-over";
      circ(q, x, y, r * 0.24, "#000");
    };
    /* everything that is cut into the stone, except the lap */
    const cuts = (q) => {
      for (const [r, w] of [
        [R - 5, 1.8],
        [R - 15, 1.8],
      ]) {
        q.strokeStyle = "#000";
        q.lineWidth = w;
        q.beginPath();
        q.arc(X, Y, r, 0, TAU);
        q.stroke();
      }
      for (let i = 0; i < 96; i++) {
        const a = (i * TAU) / 96;
        line(
          q,
          [
            [X + Math.cos(a) * (R - 7.6), Y + Math.sin(a) * (R - 7.6)],
            [X + Math.cos(a + 0.035) * (R - 12.4), Y + Math.sin(a + 0.035) * (R - 12.4)],
          ],
          1.25,
          "#000",
        );
      }
      path(q, `M${X - 13} ${Y - 116}A13 13 0 0 0 ${X + 13} ${Y - 116}A15.5 15.5 0 0 1 ${X - 13} ${Y - 116}Z`, "#000");
      sunStar(q, X, Y - 114, 8);
      gazelle(q, X - 45, Y - 84, 0.98, 1);
      gazelle(q, X + 47, Y - 84, 0.98, -1);
      palm(q, X + 1, Y - 14, 0.92);
      man(q, X + 97, Y - 31, 0.98, -1);
      line(
        q,
        [
          [X + 83, Y - 68],
          [X + 83, Y - 18],
        ],
        1.7,
        "#000",
      );
      path(q, `M${X + 83} ${Y - 76}l3.4 8h-6.8z`, "#000");
      /* snake on the left */ q.strokeStyle = "#000";
      q.lineWidth = 2.8;
      q.lineCap = "round";
      q.beginPath();
      for (let i = 0; i <= 40; i++) {
        const y = Y - 34 + i * 1.7,
          x = X - 113 + Math.sin(i * 0.45) * 3.6;
        i ? q.lineTo(x, y) : q.moveTo(x, y);
      }
      q.stroke();
      ell(q, X - 113, Y - 37, 3.4, 4.4, "#000");
      cut(
        q,
        [
          [X - 114, Y - 38],
          [X - 113.9, Y - 38],
        ],
        1,
      );
      fish(q, X - 54, Y + 49, 0.82, 1);
      fish(q, X - 22, Y + 49, 0.82, 1);
      fish(q, X + 10, Y + 49, 0.82, 1);
      sunStar(q, X + 62, Y + 40, 7.5);
      /* two drinkers and the jar */ man(q, X - 41, Y + 105, 0.86, 1, 1);
      man(q, X + 41, Y + 105, 0.86, -1, 1);
      path(
        q,
        `M${X - 5} ${Y + 88}H${X + 5}L${X + 4} ${Y + 92}Q${X + 13} ${Y + 98} ${X + 9} ${Y + 107}Q${X + 6} ${Y + 113} ${X} ${Y + 113}Q${X - 6} ${Y + 113} ${X - 9} ${Y + 107}Q${X - 13} ${Y + 98} ${X - 4} ${Y + 92}Z`,
        "#000",
      );
      for (const y of [97, 102, 107])
        cut(
          q,
          [
            [X - 9, Y + y],
            [X + 9, Y + y],
          ],
          0.8,
        );
      for (const s of [-1, 1])
        path(q, `M${X + s * 2.4} ${Y + 88}Q${X + s * 10} ${Y + 76} ${X + s * 36} ${Y + 77}`, "", "#000", 1.5);
      for (const s of [-1, 1])
        for (const [a, b] of [
          [82, 70],
          [90, 60],
        ]) {
          q.lineWidth = 1.3;
          q.strokeStyle = "#000";
          q.beginPath();
          q.arc(X + s * a, Y + b + 4, 3.6, 0, TAU);
          q.stroke();
          circ(q, X + s * a, Y + b + 4, 1.2, "#000");
        }
    };
    const mask = (key, c, lap) =>
      layer(o, "muhur" + key, PW, PH, (q) => {
        q.scale(d, d);
        cuts(q);
        if (lap) rope(q, E, 11.4, "#000");
        q.globalCompositeOperation = "source-in";
        q.fillStyle = c;
        q.fillRect(0, 0, 396, h);
      });
    const put = (q, L, x = 0, y = 0) => q.drawImage(L, x, y, 396, h);
    const figs = mask("f", "#5c2410", 0),
      pale = mask("p", "#ffc9a0", 0);
    paint(K, "kil6", (q) => {
      q.fillStyle = lin(q, 0, 0, 0, h, [
        [0, "#bd653d"],
        [0.5, "#a5502f"],
        [1, "#7b3520"],
      ]);
      q.fillRect(0, 0, 396, h);
      for (let i = 0; i < 60; i++)
        ell(
          q,
          rnd(i, 31) * 396,
          rnd(i, 32) * h,
          20 + rnd(i, 33) * 60,
          8 + rnd(i, 34) * 20,
          i % 2 ? "rgba(255,190,130,.05)" : "rgba(70,18,5,.06)",
          rnd(i, 35) * 3,
        );
      for (let i = 0; i < 3600; i++)
        circ(
          q,
          rnd(i, 1) * 396,
          rnd(i, 2) * h,
          0.3 + rnd(i, 3) ** 3 * 2,
          i % 2 ? "rgba(255,205,155,.14)" : "rgba(60,15,5,.17)",
        );
      /* fine cracks of dried clay */
      for (let i = 0; i < 11; i++) {
        let x = rnd(i, 41) * 396,
          y = rnd(i, 42) * h,
          a = rnd(i, 43) * 6;
        const p = [[x, y]];
        for (let k = 0; k < 12; k++) {
          a += (rnd(i, k + 50) - 0.5) * 1.3;
          x += Math.cos(a) * 7;
          y += Math.sin(a) * 7;
          p.push([x, y]);
        }
        line(
          q,
          p.map(([x, y]) => [x + 0.8, y + 0.8]),
          0.9,
          "rgba(255,205,160,.3)",
        );
        line(q, p, 0.9, "rgba(55,14,4,.5)");
      }
      /* the same seal pressed into the clay, again and again */
      for (const [x, y, s, r] of [
        [22, 152, 0.43, -0.5],
        [384, 196, 0.4, 0.4],
        [12, 322, 0.38, 0.9],
        [372, 420, 0.5, -0.3],
        [196, 16, 0.32, 0.2],
        [28, 500, 0.42, 0.5],
        [210, 498, 0.36, -0.8],
      ]) {
        q.save();
        q.translate(x, y);
        q.rotate(r);
        q.scale(s, s);
        q.fillStyle = rad(q, 0, 0, R * 0.6, R, [
          [0, "rgba(70,20,6,.16)"],
          [0.92, "rgba(70,20,6,.3)"],
          [1, "rgba(70,20,6,.05)"],
        ]);
        q.beginPath();
        q.arc(0, 0, R, 0, TAU);
        q.fill();
        q.translate(-X, -Y);
        q.globalAlpha = 0.55;
        put(q, figs, 1.6, 2.2);
        q.globalAlpha = 0.42;
        put(q, pale, -1.2, -1.4);
        q.restore();
      }
      /* cord with carnelian, pearl and gold */
      const bead = (x, y, a, k) =>
        at(q, x, y, 1, a, (q) => {
          ell(q, 1.5, 3.4, k === 1 ? 5 : 7, 4, "rgba(45,10,0,.4)");
          if (k === 1) {
            circ(q, 0, 0, 5, "#e9ddd4");
            circ(q, -1.4, -1.6, 1.8, "#fff");
          } else if (k === 2) {
            q.fillStyle = lin(q, 0, -5, 0, 5, [
              [0, "#ffe9a0"],
              [0.5, "#d79a2c"],
              [1, "#8a5414"],
            ]);
            q.fillRect(-2.4, -5, 4.8, 10);
          } else {
            q.fillStyle = lin(q, 0, -5, 0, 5, [
              [0, "#ff9a6a"],
              [0.4, "#d8391c"],
              [1, "#7c1408"],
            ]);
            q.beginPath();
            q.roundRect(-7, -4.6, 14, 9.2, 4);
            q.fill();
            ell(q, -1.6, -2, 3.4, 1, "rgba(255,235,215,.75)");
          }
        });
      for (const [A, B, C] of [
        [
          [-12, 262],
          [22, 214],
          [70, 226],
        ],
        [
          [408, 268],
          [372, 300],
          [322, 262],
        ],
      ]) {
        path(q, `M${A}Q${B} ${C}`, "", "rgba(45,10,0,.45)", 3.4);
        path(q, `M${A}Q${B} ${C}`, "", "#6b4a2c", 1.8);
        const P = (f) => [
          (1 - f) ** 2 * A[0] + 2 * f * (1 - f) * B[0] + f * f * C[0],
          (1 - f) ** 2 * A[1] + 2 * f * (1 - f) * B[1] + f * f * C[1],
        ];
        for (let i = 0; i < 7; i++) {
          const f = 0.1 + i * 0.115,
            [x, y] = P(f),
            [u, v] = P(f + 0.02);
          bead(x, y, Math.atan2(v - y, u - x), [0, 2, 1, 2, 0, 2, 1][i]);
        }
      }
      /* the stone */
      q.save();
      q.shadowColor = "rgba(40,8,0,.75)";
      q.shadowBlur = 22;
      q.shadowOffsetY = 11;
      circ(q, X, Y, R, "#a48c69");
      q.restore();
      circ(q, X + 1.4, Y + 3, R, "#7c6445");
      q.save();
      q.beginPath();
      q.arc(X, Y, R - 0.6, 0, TAU);
      q.clip();
      q.fillStyle = rad(q, X - 50, Y - 64, 10, 262, [
        [0, "#f8efdb"],
        [0.45, "#e0d0b1"],
        [1, "#a68e6b"],
      ]);
      q.fillRect(X - R, Y - R, 2 * R, 2 * R);
      for (let i = 0; i < 50; i++)
        ell(
          q,
          X + (rnd(i, 61) - 0.5) * 2 * R,
          Y + (rnd(i, 62) - 0.5) * 2 * R,
          10 + rnd(i, 63) * 34,
          4 + rnd(i, 64) * 10,
          i % 2 ? "rgba(255,252,238,.13)" : "rgba(130,98,58,.09)",
          rnd(i, 65) * 3,
        );
      for (let i = 0; i < 1700; i++)
        circ(
          q,
          X + (rnd(i, 5) - 0.5) * 2 * R,
          Y + (rnd(i, 6) - 0.5) * 2 * R,
          0.3 + rnd(i, 7) ** 3 * 1.6,
          i % 2 ? "rgba(255,255,245,.32)" : "rgba(95,66,34,.24)",
        );
      for (let i = 0; i < 9; i++) {
        let x = X + (rnd(i, 11) - 0.5) * 230,
          y = Y + (rnd(i, 12) - 0.5) * 230,
          a = rnd(i, 13) * 6;
        const p = [[x, y]];
        for (let k = 0; k < 11; k++) {
          a += rnd(i, k + 20) - 0.5;
          x += Math.cos(a) * 7;
          y += Math.sin(a) * 7;
          p.push([x, y]);
        }
        line(
          q,
          p.map(([x, y]) => [x + 0.7, y + 0.7]),
          0.6,
          "rgba(255,255,240,.6)",
        );
        line(q, p, 0.65, "rgba(85,56,28,.5)");
      }
      q.restore();
      q.strokeStyle = "rgba(255,250,232,.8)";
      q.lineWidth = 1.6;
      q.beginPath();
      q.arc(X, Y, R - 1.4, 2.7, 5.2);
      q.stroke();
    });
    const a = -2.3 + (t ? t * 0.03 : 0),
      lx = Math.cos(a),
      ly = Math.sin(a),
      dark = mask("d", "#3d2210", 1),
      light = mask("l", "#fffcee", 1),
      floor = mask("z", "#9a7850", 1),
      T = layer(o, "muhurT", PW, PH, () => {}),
      q = T.getContext("2d");
    /* the floor of the cuts, seen past the lit edge */
    q.setTransform(1, 0, 0, 1, 0, 0);
    q.globalCompositeOperation = "source-over";
    q.clearRect(0, 0, PW, PH);
    q.setTransform(d, 0, 0, d, 0, 0);
    put(q, floor, -lx * 1.5, -ly * 1.5);
    q.globalCompositeOperation = "destination-in";
    put(q, dark);
    g.save();
    g.beginPath();
    g.arc(X, Y, R - 0.6, 0, TAU);
    g.clip();
    put(g, light, -lx * 1.25, -ly * 1.25);
    put(g, dark);
    put(g, T);
    rope(
      g,
      E.map((e) => ({ x: e.x - lx * 1.6, y: e.y - ly * 1.6 })),
      4.4,
      "rgba(200,168,120,.75)",
    );
    g.fillStyle = lin(g, X + lx * R, Y + ly * R, X - lx * R, Y - ly * R, [
      [0, "rgba(255,250,225,.2)"],
      [0.5, "rgba(255,250,225,0)"],
      [1, "rgba(60,30,8,.24)"],
    ]);
    g.fillRect(X - R, Y - R, 2 * R, 2 * R);
    g.restore();
    /* chips off the rim, clay showing through */
    for (const [b, w, z] of [
      [0.62, 0.1, 9],
      [2.5, 0.07, 6],
      [5.75, 0.06, 5],
    ]) {
      const p = [];
      for (let i = 0; i <= 8; i++) {
        const c = b - w + (i * w) / 4;
        p.push([X + Math.cos(c) * (R + 1.5), Y + Math.sin(c) * (R + 1.5)]);
      }
      for (let i = 8; i >= 0; i--) {
        const c = b - w + (i * w) / 4,
          z1 = z * Math.sin((i / 8) * Math.PI) * (0.6 + rnd(i, b) * 0.6);
        p.push([X + Math.cos(c) * (R - z1), Y + Math.sin(c) * (R - z1)]);
      }
      poly(g, p, "#8f4729");
      line(g, p.slice(9), 1.3, "#f3e6ca");
    }
    lower(o, "bahrain");
  },
};
export default theme;
