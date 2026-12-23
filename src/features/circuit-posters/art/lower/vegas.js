import { TAU, rnd, lin, rad } from "../kit";
import { at, circ, line, path } from "../shapes";
import { rect } from "./shared";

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
export default vegas;
