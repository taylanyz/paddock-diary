import { sunDisc } from "../engine";
import { rnd, kit, paint, rope, lin, rad, near, outward, trace, pick } from "../kit";
import { circ, ell, poly, line, path, at, bb } from "../shapes";

/* Portimão: the Algarve sea cave (Benagil); the track is the opening in its roof. */
const theme = {
  cls: "u-magara",
  title: "<b>Portimão</b><small>Autódromo do Algarve</small>",
  sub: () => "4,653 km, 15 viraj",
  flat: 1,
  fit: 1,
  tilt: 1,
  box: [0.115, 0.2, 0.77, 0.21],
  ground: "#0a5a70",
  ink: "#fff6dc",
  full(o) {
    const K = kit(o, 480),
      { g, h, E, n, t } = K,
      b = bb(E),
      cx = b.x + b.w / 2,
      Y = 302,
      out = outward(E);
    const bird = (q, x, y, s, f, c) =>
      path(
        q,
        `M${x - 7 * s} ${y - 2 * s - f}Q${x - 3 * s} ${y - 4 * s} ${x} ${y}Q${x + 3 * s} ${y - 4 * s} ${x + 7 * s} ${y - 2 * s - f}`,
        "",
        c,
        1.5 * s,
      );
    paint(K, "magara7", (q) => {
      q.fillStyle = "#3d160c";
      q.fillRect(0, 0, 396, h);
      const wob = (k) =>
        E.map((e, i) => ({
          x: e.x + Math.sin(i * 0.09 + k * 1.3) * k * 0.6 + Math.sin(i * 0.31 + k) * k * 0.16,
          y: e.y + Math.cos(i * 0.07 + k * 2.1) * k * 0.6,
        }));
      const C = [
        "#ffe0a0",
        "#f9ba58",
        "#f6cb7c",
        "#e9983c",
        "#f0ab54",
        "#d67a30",
        "#e18f42",
        "#c26628",
        "#cd7834",
        "#a75020",
        "#b35c28",
        "#8c3d18",
        "#99481f",
        "#742f12",
        "#7e3816",
        "#5b2410",
      ];
      for (let k = 15; k >= 0; k--) {
        const w = 13 + k * k * 0.62 + k * 13,
          P = wob(k);
        rope(
          q,
          P.map((e) => ({ x: e.x, y: e.y + 2.4 })),
          w + 3,
          "rgba(60,18,4,.34)",
        );
        rope(q, P, w, C[k]);
        rope(q, P, w - 2.4, "rgba(255,238,190,.16)");
        rope(q, P, w - 4.4, C[k]);
        if (k < 11) {
          rope(q, P, w - 7 - k * 0.5, "rgba(110,40,10,.18)");
          rope(q, P, w - 8.4 - k * 0.5, C[k]);
        }
      }
      /* pits, pebbles in the sandstone, vertical water stains */
      for (let i = 0; i < 2600; i++) {
        const x = rnd(i, 1) * 396,
          y = rnd(i, 2) * 310,
          r = 0.3 + rnd(i, 3) ** 3 * 2.2;
        circ(q, x + 0.5, y + 0.6, r, "rgba(255,232,175,.2)");
        circ(q, x, y, r, i % 3 ? "rgba(70,22,2,.17)" : "rgba(255,225,160,.16)");
      }
      for (let i = 0; i < 46; i++) {
        const e = E[Math.floor(rnd(i, 11) * n)],
          [a, c] = out(e),
          d = 12 + rnd(i, 12) * 14,
          l = 18 + rnd(i, 13) * 46;
        line(
          q,
          [
            [e.x + a * d, e.y + c * d],
            [e.x + a * (d + l), e.y + c * (d + l)],
          ],
          1 + rnd(i, 14) * 3,
          i % 2 ? "rgba(90,32,8,.1)" : "rgba(255,225,160,.1)",
        );
      }
      for (let i = 0; i < 14; i++) {
        let x = rnd(i, 16) * 396,
          y = 96 + rnd(i, 17) * 190,
          a = rnd(i, 18) * 6;
        if (near(E, x, y)[0] < 24) continue;
        const p = [[x, y]];
        for (let k = 0; k < 8; k++) {
          a += (rnd(i, k + 20) - 0.5) * 1.3;
          x += Math.cos(a) * 6;
          y += Math.sin(a) * 6;
          p.push([x, y]);
        }
        line(
          q,
          p.map(([x, y]) => [x + 1, y + 1]),
          0.9,
          "rgba(255,226,165,.35)",
        );
        line(q, p, 1, "rgba(65,20,4,.5)");
      }
      q.fillStyle = rad(q, cx, 190, 120, 320, [
        [0, "rgba(45,12,5,0)"],
        [0.7, "rgba(45,12,5,.5)"],
        [1, "rgba(45,12,5,.95)"],
      ]);
      q.fillRect(0, 0, 396, h);
      q.fillStyle = lin(q, 0, 0, 0, 112, [
        [0, "rgba(45,12,5,.85)"],
        [1, "rgba(45,12,5,0)"],
      ]);
      q.fillRect(0, 0, 396, 112);
      /* three mouths to the sea: rock thickness, sky, far stacks */
      const arch = (x, w, top) => {
        const d = (k) =>
          `M${x - w - k} ${Y + 8}V${top + 26}C${x - w - k} ${top + 6 - k} ${x - w * 0.45} ${top - k} ${x} ${top - k}S${x + w + k} ${top + 6 - k} ${x + w + k} ${top + 26}V${Y + 8}Z`;
        path(q, d(9), "rgba(70,24,6,.5)");
        path(q, d(5), "#f3b25a");
        path(q, d(2.6), "#a4531f");
        q.save();
        q.clip(new Path2D(d(0)));
        q.fillStyle = lin(q, 0, top, 0, Y - 10, [
          [0, "#6fc6ee"],
          [1, "#e9f8f0"],
        ]);
        q.fillRect(x - w - 2, top - 2, 2 * w + 4, Y);
        q.fillStyle = lin(q, 0, Y - 13, 0, Y + 8, [
          [0, "#1686a8"],
          [1, "#33c7c6"],
        ]);
        q.fillRect(x - w - 2, Y - 13, 2 * w + 4, 24);
        path(
          q,
          `M${x - w} ${Y - 10}V${Y - 24}Q${x - w + 9} ${Y - 31} ${x - w + 15} ${Y - 22}L${x - w + 18} ${Y - 10}Z`,
          "#e39a48",
        );
        path(q, `M${x + w * 0.45} ${Y - 11}l2 -13q5 -5 9 0l3 13z`, "#d98a3c");
        for (let i = 0; i < 7; i++)
          line(
            q,
            [
              [x - w + rnd(i, x) * w * 2, Y - 9 + i * 2],
              [x - w + rnd(i, x) * w * 2 + 7, Y - 9 + i * 2],
            ],
            0.9,
            "rgba(255,255,255,.7)",
          );
        q.restore();
      };
      arch(52, 38, 246);
      arch(346, 36, 250);
      /* beach */
      q.fillStyle = lin(q, 0, Y, 0, h, [
        [0, "#46d5cb"],
        [0.07, "#1fa8b4"],
        [0.25, "#0e7389"],
        [1, "#073f55"],
      ]);
      q.fillRect(0, Y, 396, h);
      path(
        q,
        `M88 ${Y + 9}Q100 ${Y - 14} 150 ${Y - 17}Q210 ${Y - 22} 262 ${Y - 16}Q304 ${Y - 12} 314 ${Y + 6}Q300 ${Y + 31} 202 ${Y + 33}Q104 ${Y + 32} 88 ${Y + 9}Z`,
        "rgba(190,245,230,.45)",
      );
      path(
        q,
        `M98 ${Y + 5}Q112 ${Y - 14} 152 ${Y - 17}Q210 ${Y - 22} 260 ${Y - 16}Q298 ${Y - 11} 304 ${Y + 4}Q288 ${Y + 22} 202 ${Y + 24}Q114 ${Y + 23} 98 ${Y + 5}Z`,
        lin(q, 0, Y - 20, 0, Y + 24, [
          [0, "#d9a35a"],
          [0.35, "#ffe9b4"],
          [0.8, "#f7d48b"],
          [1, "#d9a75c"],
        ]),
      );
      for (let i = 0; i < 300; i++) {
        const a = rnd(i, 31) * 6.3,
          r = Math.sqrt(rnd(i, 32));
        circ(
          q,
          201 + Math.cos(a) * r * 94,
          Y + 3 + Math.sin(a) * r * 17,
          0.5,
          i % 2 ? "rgba(140,85,30,.35)" : "rgba(255,255,235,.7)",
        );
      }
      for (let i = 0; i < 5; i++)
        path(q, `M${128 + i * 30} ${Y + 9 + (i % 2) * 5}q8 -3 16 0t16 0`, "", "rgba(170,110,45,.35)", 1);
      /* wall foot and rocks */ for (const [x, y, s] of [
        [104, Y + 3, 1],
        [116, Y - 3, 0.6],
        [300, Y + 2, 0.9],
        [288, Y - 5, 0.6],
      ]) {
        path(
          q,
          `M${x - 11 * s} ${y + 4 * s}Q${x - 10 * s} ${y - 8 * s} ${x} ${y - 9 * s}Q${x + 11 * s} ${y - 7 * s} ${x + 12 * s} ${y + 4 * s}Z`,
          "#8e431b",
        );
        path(q, `M${x - 7 * s} ${y - 3 * s}Q${x - 3 * s} ${y - 8 * s} ${x + 5 * s} ${y - 6 * s}`, "", "#f0b264", 1.4);
      }
      /* clear water below: caustic net, sand and weed on the bottom */
      for (let r = 0; r < 17; r++)
        for (let k = -1; k < 13; k++) {
          const x = k * 34 + (r % 2) * 17 + (rnd(r, k) - 0.5) * 12,
            y = Y + 34 + r * 17 + (rnd(k, r) - 0.5) * 7;
          q.globalAlpha = 0.2 * (1 - r / 18);
          path(q, `M${x} ${y}q8 -8 17 -3q9 5 17 -1M${x + 17} ${y - 3}q-3 9 4 15`, "", "#c9fff0", 1.6);
        }
      q.globalAlpha = 1;
      for (let i = 0; i < 9; i++)
        ell(q, rnd(i, 51) * 396, 470 + rnd(i, 52) * 110, 20 + rnd(i, 53) * 30, 6 + rnd(i, 54) * 8, "rgba(3,40,56,.32)");
      /* people, towels, parasols */
      const guy = (x, y, c, f) => {
        ell(q, x + 6, y + 12, 7, 1.3, "rgba(120,70,20,.4)");
        line(
          q,
          [
            [x - 1, y + 5],
            [x - 1.6, y + 12],
          ],
          1.5,
          "#8a4c28",
        );
        line(
          q,
          [
            [x + 1, y + 5],
            [x + 2, y + 12],
          ],
          1.5,
          "#8a4c28",
        );
        line(
          q,
          [
            [x, y - 1],
            [x, y + 5],
          ],
          3.4,
          c,
        );
        line(
          q,
          [
            [x, y],
            [x + f * 5, y - (f > 0 ? 4 : -3)],
          ],
          1.3,
          "#8a4c28",
        );
        circ(q, x, y - 4.4, 2.4, "#8a4c28");
        path(q, `M${x - 2.5} ${y - 5}a2.5 2.5 0 0 1 5 0z`, "#2d1710");
      };
      const sh = (x, y, c) => {
        ell(q, x + 7, y + 9, 12, 2.6, "rgba(120,70,20,.35)");
        line(
          q,
          [
            [x, y - 9],
            [x + 1, y + 9],
          ],
          1.3,
          "#fff3d8",
        );
        for (let i = 0; i < 6; i++) {
          const a = x - 13 + i * 4.33;
          path(
            q,
            `M${x} ${y - 13}Q${a + 1} ${y - 9} ${a} ${y - 1}Q${a + 2.2} ${y - 3} ${a + 4.33} ${y - 1}Q${a + 3} ${y - 9} ${x} ${y - 13}Z`,
            i % 2 ? "#fff8e8" : c,
          );
        }
      };
      for (const [x, y, c] of [
        [150, Y + 3, "#1f6fb8"],
        [250, Y + 6, "#d3322e"],
      ]) {
        poly(
          q,
          [
            [x + 8, y + 4],
            [x + 24, y + 2],
            [x + 28, y + 7],
            [x + 11, y + 9],
          ],
          c,
        );
        line(
          q,
          [
            [x + 13, y + 5],
            [x + 16, y + 8],
          ],
          1.2,
          "#fff",
        );
      }
      sh(150, Y - 3, "#d3322e");
      sh(249, Y, "#1f8a5b");
      guy(190, Y - 4, "#1f5fae", 1);
      guy(200, Y - 3, "#e8742a", -1);
      guy(224, Y + 4, "#d3322e", 1);
      /* grass and roots over the edge */
      for (let i = 0; i < 150; i++) {
        const e = E[Math.floor(rnd(i, 61) * n)],
          [a, c] = out(e);
        if (rnd(i, 62) < 0.42) continue;
        const x = e.x + a * 3,
          y = e.y + c * 3,
          l = 4 + rnd(i, 63) * 8;
        path(
          q,
          `M${x} ${y}q${a * 3 + (rnd(i, 64) - 0.5) * 5} ${c * 2 + l * 0.4} ${a * 2 + (rnd(i, 65) - 0.5) * 6} ${l}`,
          "",
          pick(["#3f7a35", "#6a9d3f", "#2f5f2c", "#8db04a"], rnd(i, 66)),
          1.2,
        );
      }
    });
    /* sky through the roof */
    g.save();
    trace(g, E);
    g.clip();
    g.fillStyle = lin(g, 0, b.y, 0, b.y + b.h, [
      [0, "#1277cc"],
      [0.6, "#5cb8ec"],
      [1, "#bfeaf7"],
    ]);
    g.fillRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8);
    sunDisc(g, b.x + b.w * 0.87, b.y + b.h * 0.56, 13);
    for (let i = 0; i < 4; i++) {
      const s = [1, 0.7, 0.85, 0.6][i],
        x = b.x + ((i * 92 + 34 + t * 0.35) % (b.w + 60)) - 30,
        y = b.y + b.h * [0.78, 0.5, 0.88, 0.66][i];
      for (const [c, e] of [
        ["rgba(150,195,225,.8)", 2],
        ["#fff", 0],
      ])
        for (const [a, q, r] of [
          [-14, 1, 6],
          [-4, -3, 9],
          [8, -1, 8],
          [17, 2, 5],
        ])
          circ(g, x + a * s, y + (q + e) * s, r * s, c);
    }
    for (let i = 0; i < 3; i++)
      bird(
        g,
        b.x + b.w * (0.36 + i * 0.09) + (t ? Math.sin(t * 0.03 + i) * 12 : 0),
        b.y + b.h * (0.86 - i * 0.05),
        0.75,
        t ? Math.sin(t * 0.3 + i) * 2 : 0,
        "#fff",
      );
    g.restore();
    /* rock thickness, lit edge */
    rope(
      g,
      E.map((e) => ({ x: e.x, y: e.y + 2 })),
      9.5,
      "#74300f",
    );
    rope(g, E, 7.4, "#c4702c");
    rope(
      g,
      E.map((e) => ({ x: e.x, y: e.y - 1 })),
      5,
      "#ffe3a4",
    );
    rope(g, E, 1.5, "#fffdf0");
    paint(K, "ot7", (q) => {
      for (let i = 0; i < 130; i++) {
        const e = E[Math.floor(rnd(i, 67) * n)],
          [a, c] = out(e);
        if (rnd(i, 68) < 0.5 || c < -0.2) continue;
        const x = e.x - a * 1.5,
          y = e.y - c * 1.5 - 2,
          l = 5 + rnd(i, 69) * 10;
        path(
          q,
          `M${x} ${y}q${(rnd(i, 70) - 0.5) * 5} ${l * 0.5} ${(rnd(i, 71) - 0.5) * 6} ${l}`,
          "",
          pick(["#4d8a3a", "#7fae45", "#2f6a30"], rnd(i, 72)),
          1.15,
        );
        if (i % 6 === 0) circ(q, x + (rnd(i, 71) - 0.5) * 6, y + l, 1.3, "#ffd23f");
      }
    });
    /* light: soft shafts with dust */
    const s = t ? Math.sin(t * 0.03) * 8 : 0,
      y2 = b.y + b.h + 4;
    g.save();
    g.globalCompositeOperation = "screen";
    for (const [a, c, w0, w1, al] of [
      [-100, -58, 34, 60, 0.3],
      [-52, -26, 22, 34, 0.24],
      [-12, 2, 40, 56, 0.38],
      [50, 40, 36, 62, 0.44],
      [98, 78, 18, 34, 0.28],
    ])
      poly(
        g,
        [
          [cx + a - w0 / 2, y2],
          [cx + a + w0 / 2, y2],
          [cx + c + w1 / 2 + s, Y + 12],
          [cx + c - w1 / 2 + s, Y + 12],
        ],
        lin(g, 0, y2, 0, Y + 14, [
          [0, "rgba(255,236,170,0)"],
          [0.25, `rgba(255,236,170,${al})`],
          [1, "rgba(255,240,190,.08)"],
        ]),
      );
    for (let i = 0; i < 40; i++) {
      const f = (rnd(i, 3) + t * 0.003) % 1;
      circ(
        g,
        cx - 90 + rnd(i, 4) * 180 + s * f,
        y2 + f * (Y - y2),
        0.5 + rnd(i, 5) * 0.8,
        `rgba(255,245,205,${0.65 * Math.sin(f * Math.PI)})`,
      );
    }
    g.restore();
    /* foam, painted fishing boat, swimmer, kayak */
    const wv = t ? Math.sin(t * 0.08) : 0;
    path(
      g,
      `M92 ${Y + 9 + wv}Q110 ${Y + 27 + wv} 202 ${Y + 28 + wv}Q294 ${Y + 27 + wv} 310 ${Y + 8 + wv}`,
      "",
      "rgba(255,255,255,.92)",
      2,
    );
    path(
      g,
      `M84 ${Y + 14 - wv}Q108 ${Y + 35 - wv} 202 ${Y + 35 - wv}Q300 ${Y + 34 - wv} 318 ${Y + 12 - wv}`,
      "",
      "rgba(255,255,255,.45)",
      1.2,
    );
    at(g, 344 + (t ? Math.sin(t * 0.03) * 4 : 0), Y + 15 + wv, 1, wv * 0.03, (g) => {
      ell(g, 0, 6, 26, 3.4, "rgba(3,50,66,.4)");
      path(g, "M-25 -7Q-22 5 -13 6H15Q26 3 30 -12Q20 -5 0 -5Q-16 -5 -25 -7Z", "#1f6fb8", "#12355f", 0.8);
      path(g, "M-24 -4Q-10 0 2 0Q20 -1 29 -9", "", "#ffd23f", 2);
      path(g, "M-22 0Q-6 4 6 3Q18 3 26 -4", "", "#e0392f", 1.6);
      circ(g, 21, -3.6, 2.1, "#fff");
      circ(g, 21.6, -3.6, 1, "#111");
      g.fillStyle = "#fff6e2";
      g.fillRect(-13, -15, 11, 10);
      g.fillStyle = "#1f6fb8";
      g.fillRect(-11, -12.6, 7, 4);
      line(
        g,
        [
          [4, -5],
          [4, -21],
        ],
        1.2,
        "#7b4a26",
      );
      path(g, "M4 -21l8 2.6l-8 2.6z", "#e0392f");
    });
    const kx = 48 + (t ? Math.sin(t * 0.025) * 12 : 0);
    ell(g, kx, Y + 18, 19, 2.4, "rgba(3,50,66,.35)");
    path(
      g,
      `M${kx - 19} ${Y + 13}Q${kx} ${Y + 22} ${kx + 19} ${Y + 13}Q${kx} ${Y + 16} ${kx - 19} ${Y + 13}Z`,
      "#ff7a2e",
    );
    line(
      g,
      [
        [kx, Y + 14],
        [kx, Y + 7],
      ],
      3.6,
      "#17315f",
    );
    circ(g, kx, Y + 3.6, 2.5, "#8a4c28");
    line(
      g,
      [
        [kx - 12, Y + 13],
        [kx + 12, Y + 4],
      ],
      1.2,
      "#fff",
    );
    for (const [x, y, r] of [
      [kx - 13.4, Y + 13.6, -0.3],
      [kx + 13.4, Y + 3.4, -0.3],
    ])
      ell(g, x, y, 3, 1.4, "#ffd23f", r);
    /* a small shoal in the clear water */
    for (let i = 0; i < 9; i++) {
      const x = ((250 + i * 13 + (i % 3) * 5 + t * 0.5) % 440) - 20,
        y = 462 + ((i * 19) % 34);
      at(g, x, y, 0.62, 0, (g) => {
        path(g, "M-9 0Q0 -6 10 0Q0 6 -9 0ZM-8 0L-14 -4V4Z", "rgba(190,240,235,.5)");
      });
    }
  },
};
export default theme;
