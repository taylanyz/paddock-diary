import { TAU, rnd, kit, paint, rope, lin, near, trace } from "../kit";
import { circ, ell, poly, line, path } from "../shapes";
import { lower } from "../lower/index";

/* Jeddah: painted on an Asir wall (al-Qatt), with its stepped diamonds, pattern squares and star. */
const theme = {
  cls: "u-asir",
  title: "<b>Jeddah</b><small>Corniche Circuit</small>",
  sub: () => "6,175 km, 27 viraj",
  flat: 1,
  fit: 1,
  tilt: 1,
  box: [0.05, 0.166, 0.87, 0.24],
  ground: "#efe7dc",
  ink: "#1c1715",
  full(o) {
    const K = kit(o, 480),
      { g, h, E, t } = K,
      I = "#1c1715",
      R = "#b3241d",
      G = "#2f6b2c",
      O = "#d9731c",
      Y = "#e3ad1e",
      B = "#2b7fa8",
      W = "#f4ede2";
    const pg = (q, p, c) => {
      poly(q, p, c);
      q.strokeStyle = I;
      q.lineWidth = 0.7;
      q.stroke();
    };
    /* painted square: twelve of the wall's patterns in a unit cell */
    const cell = (q, x, y, s, k) => {
      q.save();
      q.translate(x, y);
      q.beginPath();
      q.rect(0, 0, s, s);
      q.clip();
      q.fillStyle = W;
      q.fillRect(0, 0, s, s);
      const m = s / 2,
        T = (p, c) =>
          pg(
            q,
            p.map(([a, b]) => [a * s, b * s]),
            c,
          ),
        V = 0.5;
      switch (k % 12) {
        case 0:
          for (let i = 0; i < 4; i++)
            for (let j = 0; j < 4; j++)
              if ((i + j) % 2) {
                q.fillStyle = I;
                q.fillRect((i * s) / 4, (j * s) / 4, s / 4, s / 4);
              } else {
                q.fillStyle = i % 2 ? R : W;
                q.fillRect((i * s) / 4, (j * s) / 4, s / 4, s / 4);
              }
          break;
        case 1:
          for (let i = 0; i < 8; i++) {
            const a = (i * TAU) / 8;
            pg(
              q,
              [
                [m, m],
                [m + Math.cos(a - 0.39) * s * 0.2, m + Math.sin(a - 0.39) * s * 0.2],
                [m + Math.cos(a) * s * 0.48, m + Math.sin(a) * s * 0.48],
                [m + Math.cos(a + 0.39) * s * 0.2, m + Math.sin(a + 0.39) * s * 0.2],
              ],
              [R, Y][i % 2],
            );
          }
          circ(q, m, m, s * 0.1, I);
          break;
        case 2:
          T(
            [
              [0, 0],
              [1, 0],
              [V, V],
            ],
            G,
          );
          T(
            [
              [0, 1],
              [1, 1],
              [V, V],
            ],
            G,
          );
          T(
            [
              [0, 0],
              [0, 1],
              [V, V],
            ],
            Y,
          );
          T(
            [
              [1, 0],
              [1, 1],
              [V, V],
            ],
            Y,
          );
          T(
            [
              [V, 0.3],
              [0.7, V],
              [V, 0.7],
              [0.3, V],
            ],
            R,
          );
          break;
        case 3:
          for (let i = 0; i < 5; i++) {
            q.fillStyle = [R, W, I, Y, G][i];
            q.fillRect((i * s) / 5, 0, s / 5 + 0.3, s);
          }
          for (let j = 0; j < 4; j++)
            T(
              [
                [0.4, j / 4],
                [0.6, j / 4 + 0.125],
                [0.4, j / 4 + 0.25],
              ],
              W,
            );
          break;
        case 4:
          for (let i = 3; i >= 0; i--) {
            const r = (i + 1) / 8;
            T(
              [
                [V, V - r],
                [V + r, V],
                [V, V + r],
                [V - r, V],
              ],
              [I, Y, R, G][i],
            );
          }
          for (const [a, b] of [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ])
            T(
              [
                [a, b],
                [a ? 0.66 : 0.34, b],
                [a, b ? 0.66 : 0.34],
              ],
              O,
            );
          break;
        case 5:
          T(
            [
              [0, 0],
              [1, 0],
              [V, V],
            ],
            I,
          );
          T(
            [
              [0, 1],
              [1, 1],
              [V, V],
            ],
            I,
          );
          T(
            [
              [0.25, 0],
              [0.75, 0],
              [V, 0.26],
            ],
            O,
          );
          T(
            [
              [0.25, 1],
              [0.75, 1],
              [V, 0.74],
            ],
            O,
          );
          for (const a of [0.1, 0.9]) for (let j = 1; j < 5; j++) circ(q, a * s, (j * s) / 5, s * 0.035, R);
          break;
        case 6:
          for (let j = 0; j < 4; j++) {
            q.beginPath();
            for (let i = 0; i <= 8; i++) q.lineTo((i * s) / 8, (j * 0.27 + 0.06 + (i % 2) * 0.13) * s);
            q.strokeStyle = [I, R, G, O][j];
            q.lineWidth = s * 0.075;
            q.stroke();
          }
          break;
        case 7:
          for (let i = 0; i < 5; i++)
            for (let j = 0; j < 5; j++) {
              q.fillStyle = (i + j) % 2 ? G : W;
              q.fillRect((i * s) / 5, (j * s) / 5, s / 5 + 0.2, s / 5 + 0.2);
              if (!((i + j) % 2)) circ(q, ((i + 0.5) * s) / 5, ((j + 0.5) * s) / 5, s * 0.03, I);
            }
          break;
        case 8:
          T(
            [
              [0, 0],
              [V, 0],
              [0, V],
            ],
            B,
          );
          T(
            [
              [1, 0],
              [1, V],
              [V, 0],
            ],
            O,
          );
          T(
            [
              [0, V],
              [V, 1],
              [0, 1],
            ],
            O,
          );
          T(
            [
              [1, V],
              [1, 1],
              [V, 1],
            ],
            B,
          );
          T(
            [
              [V, 0.16],
              [0.84, V],
              [V, 0.84],
              [0.16, V],
            ],
            Y,
          );
          T(
            [
              [V, 0.33],
              [0.67, V],
              [V, 0.67],
              [0.33, V],
            ],
            I,
          );
          break;
        case 9:
          for (let j = 0; j < 4; j++) {
            T(
              [
                [0, j / 4 + 0.25],
                [V, j / 4],
                [1, j / 4 + 0.25],
              ],
              [I, Y, I, R][j],
            );
          }
          break;
        case 10:
          for (let i = 0; i < 7; i++) {
            q.fillStyle = i % 2 ? W : I;
            q.fillRect(0, (i * s) / 7, s, s / 7 + 0.2);
          }
          T(
            [
              [0.2, 0],
              [0.8, 0],
              [V, V],
            ],
            R,
          );
          T(
            [
              [0.2, 1],
              [0.8, 1],
              [V, V],
            ],
            R,
          );
          break;
        default:
          for (let i = -3; i < 5; i++)
            line(
              q,
              [
                [(i * s) / 4, 0],
                [(i * s) / 4 + s, s],
              ],
              s * 0.08,
              i % 2 ? R : G,
            );
          T(
            [
              [0, 0],
              [V, 0],
              [0, V],
            ],
            W,
          );
          T(
            [
              [1, 1],
              [V, 1],
              [1, V],
            ],
            W,
          );
          circ(q, s * 0.14, s * 0.14, s * 0.06, O);
          circ(q, s * 0.86, s * 0.86, s * 0.06, O);
      }
      q.restore();
      q.strokeStyle = I;
      q.lineWidth = 1.3;
      q.strokeRect(x, y, s, s);
    };
    /* stack of dots that grows out of a tip */
    const tuft = (q, x, y, c, k = 1) => {
      for (const [a, b, r, z] of [
        [0, -3, 1.5, I],
        [0, -6.6, 1.4, c],
        [-2.7, -8.8, 1.15, c],
        [2.7, -8.8, 1.15, c],
        [0, -10.6, 1.4, I],
        [-2.2, -13.4, 1, c],
        [2.2, -13.4, 1, c],
        [0, -15.6, 1.2, c],
        [0, -18.4, 0.9, I],
      ])
        circ(q, x + a * k, y + b * k, r * k, z);
    };
    const gem = (q, x, y, r, cs) => {
      const D = (k, c) =>
        poly(
          q,
          [
            [x, y - k],
            [x + k, y],
            [x, y + k],
            [x - k, y],
          ],
          c,
        );
      D(r, I);
      D(r - 1.6, cs[0]);
      D(r - 6, I);
      D(r - 7.2, cs[1]);
      D(r - 10.4, I);
      D(r - 11.4, W);
      /* 3 x 3 inner cloth of small lozenges */ const s = (r - 11.4) / 3;
      for (let i = -1; i < 2; i++)
        for (let j = -1; j < 2; j++) {
          const a = x + (i - j) * s,
            b = y + (i + j) * s,
            c = i || j ? (i && j ? cs[2] : cs[0]) : I;
          poly(
            q,
            [
              [a, b - s * 0.86],
              [a + s * 0.86, b],
              [a, b + s * 0.86],
              [a - s * 0.86, b],
            ],
            c,
          );
          if (!(i || j)) circ(q, a, b, s * 0.34, W);
        }
      /* comb and dots on the upper edges */ for (const f of [-1, 1])
        for (let i = 1; i < 9; i++) {
          const k = i / 9,
            a = x + f * r * k,
            b = y - r * (1 - k);
          line(
            q,
            [
              [a, b],
              [a + f * 1.3, b - 2.1],
            ],
            0.8,
            I,
          );
          if (i % 2) circ(q, a + f * 2.4, b - 3.8, 0.85, cs[(i >> 1) % 3]);
        }
    };
    paint(K, "duvar6", (q) => {
      q.fillStyle = lin(q, 0, 0, 396, h, [
        [0, "#f8f2e8"],
        [0.5, "#efe6da"],
        [1, "#ddd0bf"],
      ]);
      q.fillRect(0, 0, 396, h);
      for (let i = 0; i < 90; i++)
        ell(
          q,
          rnd(i, 1) * 396,
          rnd(i, 2) * h,
          24 + rnd(i, 3) * 70,
          6 + rnd(i, 4) * 22,
          i % 2 ? "rgba(255,255,250,.16)" : "rgba(150,120,90,.055)",
          rnd(i, 5) * 3,
        );
      for (let i = 0; i < 1500; i++)
        circ(
          q,
          rnd(i, 6) * 396,
          rnd(i, 7) * h,
          0.3 + rnd(i, 8) * 0.8,
          i % 2 ? "rgba(255,255,255,.35)" : "rgba(110,85,60,.13)",
        );
      /* medallion */
      const mx = 84,
        my = 142,
        mr = 31;
      circ(q, mx, my, mr, I);
      circ(q, mx, my, mr - 1.4, O);
      for (let i = 0; i < 32; i++) {
        const a = (i * TAU) / 32;
        poly(
          q,
          [
            [mx + Math.cos(a) * (mr - 1.6), my + Math.sin(a) * (mr - 1.6)],
            [mx + Math.cos(a + 0.16) * (mr - 4.4), my + Math.sin(a + 0.16) * (mr - 4.4)],
            [mx + Math.cos(a) * (mr - 7.2), my + Math.sin(a) * (mr - 7.2)],
          ],
          i % 2 ? W : I,
        );
      }
      circ(q, mx, my, mr - 7.6, I);
      circ(q, mx, my, mr - 8.8, W);
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8 - TAU / 4,
          L = i % 2 ? 15 : 21.5,
          p = [mx + Math.cos(a) * L, my + Math.sin(a) * L];
        for (const f of [-1, 1])
          pg(
            q,
            [[mx, my], [mx + Math.cos(a + f * 0.39) * 8.6, my + Math.sin(a + f * 0.39) * 8.6], p],
            i % 2 ? (f > 0 ? Y : G) : f > 0 ? R : I,
          );
      }
      circ(q, mx, my, 4, I);
      circ(q, mx, my, 2.4, Y);
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8 + TAU / 16 - TAU / 4;
        circ(q, mx + Math.cos(a) * 17.4, my + Math.sin(a) * 17.4, 1, R);
      }
      /* painted panel, six squares and a braid */
      const px = 278,
        py = 203,
        cs = 17.5;
      for (let i = 0; i < 4; i++) {
        cell(q, px + i * cs, py, cs, [2, 0, 8, 11][i]);
        cell(q, px + i * cs, py + cs + 6, cs, [5, 7, 4, 9][i]);
      }
      q.fillStyle = I;
      q.fillRect(px - 0.6, py + cs, cs * 4 + 1.2, 6);
      for (let i = 0; i < 11; i++)
        path(q, `M${px + 1 + i * 6.2} ${py + cs + 1.2}l3 1.8l-3 1.8l2.6 0l3 -1.8l-3 -1.8z`, i % 2 ? O : Y);
      for (const [a, b, f, z] of [
        [px, py, -1, -1],
        [px + cs * 4, py, 1, -1],
        [px, py + cs * 2 + 6, -1, 1],
        [px + cs * 4, py + cs * 2 + 6, 1, 1],
      ]) {
        line(
          q,
          [
            [a, b],
            [a + f * 4, b + z * 4],
          ],
          1,
          I,
        );
        circ(q, a + f * 5.6, b + z * 5.6, 1.3, G);
        circ(q, a + f * 8, b + z * 3.4, 0.9, R);
        circ(q, a + f * 3.4, b + z * 8, 0.9, O);
      }
      /* the great frieze */
      const cy = 287,
        r = 25.6,
        C = [
          [G, Y, R],
          [Y, R, G],
          [O, G, R],
          [G, O, Y],
          [Y, G, R],
          [R, Y, G],
          [O, G, Y],
        ],
        w = 396 / 7;
      for (let i = 0; i <= 7; i++) {
        const x = i * w;
        for (const [k, c] of [
          [13.5, I],
          [12.2, W],
          [9.6, I],
          [8.4, [R, O, G, Y][i % 4]],
          [4.4, I],
          [3, W],
        ])
          poly(
            q,
            [
              [x, cy - k],
              [x + k, cy],
              [x, cy + k],
              [x - k, cy],
            ],
            c,
          );
        tuft(q, x, cy - 13, [O, R][i % 2], 0.72);
        pg(
          q,
          [
            [x - 14, cy + 27],
            [x, cy + 15],
            [x + 14, cy + 27],
          ],
          [G, R][i % 2],
        );
        pg(
          q,
          [
            [x - 6, cy + 27],
            [x, cy + 21.6],
            [x + 6, cy + 27],
          ],
          Y,
        );
      }
      for (let i = 0; i < 7; i++) {
        const x = (i + 0.5) * w;
        gem(q, x, cy, r, C[i]);
        if (near(E, x, cy - r - 12)[0] > 14) tuft(q, x, cy - r - 1, [R, G, O][i % 3], 0.94);
        else tuft(q, x, cy - r - 1, O, 0.6);
      }
      const bar = (y, a, c) => {
        q.fillStyle = c;
        q.fillRect(0, y, 396, a);
      };
      bar(314, 1.4, I);
      bar(315.4, 2.6, R);
      bar(318, 1.2, I);
      bar(319.2, 2.4, G);
      bar(321.6, 1.4, I);
      const s = 26.4;
      for (let i = 0; i < 15; i++) cell(q, i * s, 323, s, [2, 1, 9, 0, 8, 6, 4, 10, 7, 5, 3, 1, 11, 2, 8][i]);
      bar(349.4, 1.6, I);
      bar(351, 2, O);
      bar(353, 1, I);
      /* the lap: plain red on a bare strip of plaster, so it stands apart from the patterns */
      rope(q, E, 25, "rgba(246,240,230,.96)");
      trace(q, E);
      q.fillStyle = Y;
      q.fill();
      /* a few dots in the wide lobe only */ q.save();
      trace(q, E);
      q.clip();
      for (let a = 0; a < 44; a++)
        for (let b = 0; b < 20; b++) {
          const x = a * 9 + (b % 2) * 4.5,
            y = 98 + b * 8;
          if (near(E, x, y)[0] > 8.5) circ(q, x, y, 1.5, b % 2 ? I : G);
        }
      q.restore();
      rope(q, E, 9.6, I);
      rope(q, E, 6, "#c4261d");
    });
    /* white dashes run along it when it moves */
    g.save();
    g.lineDashOffset = -t * 1.6;
    rope(g, E, 1.5, "#fff3e0", [7, 9]);
    g.restore();
    /* brush grain over the paint */
    paint(K, "firca6", (q) => {
      for (let i = 0; i < 900; i++) {
        const x = rnd(i, 21) * 396,
          y = 96 + rnd(i, 22) * 258;
        line(
          q,
          [
            [x, y],
            [x + (rnd(i, 23) - 0.5) * 7, y + (rnd(i, 24) - 0.5) * 3],
          ],
          0.5,
          i % 2 ? "rgba(255,248,235,.2)" : "rgba(40,20,10,.11)",
        );
      }
      q.fillStyle = lin(q, 0, 0, 396, 240, [
        [0, "rgba(255,250,235,.12)"],
        [1, "rgba(90,60,30,.09)"],
      ]);
      q.fillRect(0, 0, 396, h);
    });
    lower(o, "jeddah");
  },
};
export default theme;
