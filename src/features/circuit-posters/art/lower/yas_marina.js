import { rnd, lin, rad } from "../kit";
import { at, circ, ell, line, path, poly } from "../shapes";
import { rect, star } from "./shared";

/* The last night of the season: the white mosque lit across the water, champagne and the cup. */
const abuDhabi = (q, done) => {
  const G = "#f3d487";
  q.fillStyle = lin(q, 0, 475, 0, 565, [
    [0, "rgba(60,30,110,0)"],
    [1, "rgba(150,60,140,.6)"],
  ]);
  q.fillRect(0, 475, 396, 92);
  for (const [x, a] of [
    [60, 0.35],
    [130, 0.12],
    [266, -0.12],
    [336, -0.35],
  ]) {
    q.fillStyle = lin(q, 0, 562, 0, 475, [
      [0, "rgba(255,226,150,.3)"],
      [1, "rgba(255,226,150,0)"],
    ]);
    poly(
      q,
      [
        [x - 3, 562],
        [x + 3, 562],
        [x + 16 + a * 90, 475],
        [x - 16 + a * 90, 475],
      ],
      q.fillStyle,
    );
  }
  /* mosque */
  const W = lin(q, 0, 495, 0, 565, [
      [0, "#fffaf0"],
      [1, "#d9bfe0"],
    ]),
    dome = (x, y, r) => {
      path(
        q,
        `M${x - r * 0.86} ${y}C${x - r * 1.25} ${y - r * 0.8} ${x - r * 0.5} ${y - r * 1.25} ${x} ${y - r * 1.65}C${x + r * 0.5} ${y - r * 1.25} ${x + r * 1.25} ${y - r * 0.8} ${x + r * 0.86} ${y}Z`,
        W,
        "rgba(120,80,140,.5)",
        0.8,
      );
      line(
        q,
        [
          [x, y - r * 1.65],
          [x, y - r * 1.65 - 6],
        ],
        1.3,
        G,
      );
      circ(q, x, y - r * 1.65 - 6, 1.4, G);
      path(
        q,
        `M${x - r * 0.5} ${y - 2}Q${x - r * 0.75} ${y - r * 0.8} ${x - r * 0.2} ${y - r * 1.2}`,
        null,
        "rgba(255,255,255,.9)",
        1.4,
      );
    };
  for (const x of [22, 126, 270, 374]) {
    rect(q, x - 3.5, 508, 7, 56, W);
    rect(q, x - 5, 524, 10, 2.6, G);
    rect(q, x - 5, 508, 10, 2.6, G);
    rect(q, x - 2.2, 498, 4.4, 10, W);
    path(q, `M${x - 3} 498Q${x} 492 ${x} 486Q${x} 492 ${x + 3} 498Z`, G);
  }
  dome(198, 528, 19);
  dome(164, 536, 11);
  dome(232, 536, 11);
  for (const x of [40, 64, 88, 108, 144, 252, 288, 308, 332, 356]) dome(x, 543, 6.5);
  rect(q, 0, 543, 396, 22, W);
  rect(q, 168, 528, 60, 16, W);
  rect(q, 0, 542, 396, 1.6, G);
  for (let i = 0; i < 28; i++)
    path(
      q,
      `M${i * 14.4 - 1} 564V554Q${i * 14.4 - 1} 548 ${i * 14.4 + 4} 546Q${i * 14.4 + 9} 548 ${i * 14.4 + 9} 554V564Z`,
      "#ffbf5c",
      "rgba(120,80,140,.5)",
      0.7,
    );
  /* water */
  q.fillStyle = lin(q, 0, 564, 0, 621, [
    [0, "#5a3a86"],
    [1, "#120f36"],
  ]);
  q.fillRect(0, 564, 396, 60);
  for (let i = 0; i < 120; i++) {
    const y = 566 + rnd(i, 2) * 52,
      x = rnd(i, 1) * 396;
    rect(
      q,
      x,
      y,
      5 + 18 * rnd(i, 3),
      1.3,
      ["rgba(255,214,130,.6)", "rgba(255,250,240,.4)", "rgba(230,130,190,.4)"][i % 3],
      0.6,
    );
  }
  const CF = ["#ffd23f", "#ff5f8f", "#5fd0ff", "#fff", "#8affc0"];
  for (let i = 0; i < 60; i++)
    at(q, rnd(i, 11) * 396, 474 + rnd(i, 12) * 72, 1, rnd(i, 13) * 6, (g) =>
      i % 3 ? rect(g, -2.6, -1.4, 5.2, 2.8, CF[i % 5]) : path(g, "M-5 0Q-2.5-4 0 0T5 0", null, CF[i % 5], 1.4),
    );
  if (done) return;
  /* champagne */
  at(q, 70, 536, 0.78, 0.3, (g) => {
    for (let i = 0; i < 70; i++) {
      const u = rnd(i, 21),
        a = -Math.PI / 2 + (rnd(i, 22) - 0.5) * (0.5 + u * 0.9);
      circ(
        g,
        Math.cos(a) * 40 * u,
        -44 + Math.sin(a) * 30 * u,
        1 + 3 * rnd(i, 23),
        i % 3 ? "rgba(255,250,230,.9)" : "rgba(255,220,130,.9)",
      );
    }
    path(
      g,
      "M-6-44H6V-22C7-10 16-8 16 6V36Q16 41 11 41H-11Q-16 41-16 36V6C-16-8-7-10-6-22Z",
      lin(g, -16, 0, 16, 0, [
        [0, "#3f8a5a"],
        [0.4, "#1c5a38"],
        [1, "#0a2c1c"],
      ]),
      "#06180f",
      1.6,
    );
    path(g, "M-7-45H7V-24C7-20-7-20-7-24Z", G, "#8a5e14", 1);
    rect(g, -15, 8, 30, 21, "#fff6e0", 1.5);
    rect(g, -15, 10, 30, 2, "#c99a3c");
    rect(g, -15, 25, 30, 2, "#c99a3c");
    star(g, 0, 19, 5, "#c99a3c");
    path(g, "M-11 4C-11-4-5-8-4-16", null, "rgba(230,255,240,.6)", 2.4);
  });
  at(q, 48, 500, 0.8, 0.5, (g) => {
    rect(g, 60, -14, 8, 9, "#d9a867", 2);
    rect(g, 58, -17, 12, 5, "#e9c08a", 2.5);
  });
  /* cup */
  at(q, 316, 536, 1.02, 0, (g) => {
    g.fillStyle = rad(g, 0, -20, 6, 62, [
      [0, "rgba(255,226,140,.6)"],
      [1, "rgba(255,210,110,0)"],
    ]);
    g.fillRect(-62, -82, 124, 124);
    ell(g, 0, 47, 30, 4, "rgba(6,4,24,.55)");
    const au = lin(g, -26, 0, 26, 0, [
      [0, "#fff6cc"],
      [0.3, "#f3c84a"],
      [0.7, "#c98a1c"],
      [1, "#ffe08a"],
    ]);
    for (const s of [-1, 1]) {
      path(g, `M${s * 22}-38C${s * 46}-42 ${s * 44}-12 ${s * 15}-8`, null, "#6b4710", 6.4);
      path(g, `M${s * 22}-38C${s * 46}-42 ${s * 44}-12 ${s * 15}-8`, null, "#f3c84a", 3.8);
    }
    path(
      g,
      "M-26-46H26C26-20 18-2 6 4V16C8 22 14 24 16 28H-16C-14 24-8 22-6 16V4C-18-2-26-20-26-46Z",
      au,
      "#6b4710",
      1.7,
    );
    ell(g, 0, -46, 26, 5, "#6b4710");
    ell(g, 0, -46, 24.5, 4, "#a86a14");
    rect(g, -22, 28, 44, 18, "#1a1230", 2);
    rect(g, -22, 28, 44, 3, G, 1);
    g.fillStyle = G;
    g.font = '800 11px "Barlow Condensed"';
    g.textAlign = "center";
    g.fillText("2027", 0, 42);
    star(g, 0, -24, 10, "#fff6cc");
    path(g, "M-19-38Q-18-18-9-6", null, "rgba(255,255,240,.85)", 3);
  });
};
export default abuDhabi;
