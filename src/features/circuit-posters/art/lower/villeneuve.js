import { lin, rad } from "../kit";
import { at, ell, line, path } from "../shapes";
import { rect } from "./shared";

/* Sugar shack breakfast: pancakes, a bottle of syrup, a checked cloth. */
const LEAF =
  "M0-20L4-12L10-15L9-6L18-9L15-3L20 0L10 8L12 12L2 10.500V20H-2V10.500L-12 12L-10 8L-20 0L-15-3L-18-9L-9-6L-10-15L-4-12Z";
const villeneuve = (q, done) => {
  /* checked cloth */
  q.save();
  q.beginPath();
  q.moveTo(-4, 548);
  for (let x = 0; x <= 400; x += 20)
    q.quadraticCurveTo(x - 10, 548 + 5 * Math.sin(x / 47), x, 546 + 4 * Math.sin(x / 60));
  q.lineTo(400, 625);
  q.lineTo(-4, 625);
  q.shadowColor = "rgba(30,10,0,.6)";
  q.shadowBlur = 8;
  q.fillStyle = "#c2202c";
  q.fill();
  q.clip();
  q.shadowColor = "transparent";
  for (let i = 0; i < 17; i++) rect(q, i * 26 - 8, 540, 13, 90, "rgba(20,5,8,.55)");
  for (let j = 0; j < 4; j++) rect(q, 0, 556 + j * 26, 396, 13, "rgba(20,5,8,.55)");
  for (let i = -30; i < 110; i++)
    line(
      q,
      [
        [i * 4, 540],
        [i * 4 + 85, 625],
      ],
      0.7,
      "rgba(255,220,200,.09)",
    );
  q.restore();
  /* spilled syrup */
  path(
    q,
    "M150 497C140 484 176 480 196 487C214 478 248 484 244 498C262 500 258 516 238 515C228 524 214 516 204 519C186 528 166 520 168 511C150 513 138 505 150 497Z",
    "rgba(40,14,0,.4)",
  );
  path(
    q,
    "M148 494C138 481 174 477 194 484C212 475 246 481 242 495C260 497 256 513 236 512C226 521 212 513 202 516C184 525 164 517 166 508C148 510 136 502 148 494Z",
    lin(q, 0, 478, 0, 522, [
      [0, "#f0a02a"],
      [0.5, "#c8650e"],
      [1, "#8a3a06"],
    ]),
  );
  path(
    q,
    "M156 491C164 484 180 484 190 488M212 484C224 481 234 485 234 491M174 512Q184 516 196 511",
    null,
    "rgba(255,240,190,.8)",
    2.2,
  );
  for (const [x, y, k, r, c] of [
    [126, 536, 0.62, 0.5, "#e2531c"],
    [262, 534, 0.55, -0.5, "#d8202c"],
    [198, 535, 0.5, 2.6, "#f08a1c"],
  ])
    at(q, x, y, k, r, (g) => {
      g.save();
      g.translate(2, 4);
      path(g, LEAF, "rgba(30,10,0,.45)");
      g.restore();
      path(g, LEAF, c, "#7a2408", 1.2);
      path(g, "M0 14V-14M0 6L-14-2M0 6L14-2M0-2L-8-10M0-2L8-10", null, "rgba(90,25,5,.5)", 1);
    });
  if (done) return;
  at(q, 72, 548, 1, 0, (g) => {
    ell(g, 2, 14, 56, 9, "rgba(30,10,0,.5)");
    ell(g, 0, 9, 54, 11, "#fff7ea");
    ell(g, 0, 7, 47, 8, "#e6d8c4");
    for (let i = 0; i < 5; i++) {
      const y = 3 - i * 9,
        x = [0, 2, -2, 1, 0][i];
      path(
        g,
        `M${x - 40} ${y - 5}C${x - 43} ${y + 5} ${x - 24} ${y + 9} ${x} ${y + 9}C${x + 24} ${y + 9} ${x + 43} ${y + 5} ${x + 40} ${y - 5}Z`,
        "#f3c884",
        "#8a4a14",
        1.2,
      );
      ell(g, x, y - 5, 40, 8, "#8a4a14");
      ell(
        g,
        x,
        y - 5.6,
        39,
        7.4,
        rad(g, x, y - 6, 4, 40, [
          [0, "#d98a35"],
          [0.8, "#c87424"],
          [1, "#efb866"],
        ]),
      );
    }
    path(
      g,
      "M-33-39C-36-46-10-49 0-48C16-50 36-45 34-39C33-36 34-28 30-28C26-28 28-35 23-35C18-34 20-15 15-15C10-15 13-32 6-33C-2-33-1-24-6-24C-11-24-8-33-15-34C-20-34-19-8-24-8C-29-8-24-33-33-39Z",
      lin(g, 0, -48, 0, -8, [
        [0, "#f3a52c"],
        [1, "#a84a08"],
      ]),
      "#7a2f04",
      1,
    );
    path(g, "M-26-41Q-8-46 10-45", null, "rgba(255,244,200,.8)", 2);
    path(g, "M-10-50L6-54L16-47L16-41L0-37L-10-43Z", "#ffe88a", "#b98a1c", 1.2);
    path(g, "M-10-50L0-44L16-47M0-44V-37", null, "#d9ab38", 1);
  });
  at(q, 318, 536, 1, 0.04, (g) => {
    ell(g, 2, 43, 36, 6, "rgba(30,10,0,.5)");
    path(g, "M12-28C30-28 28-8 14-8", null, "#d99a4a", 5);
    path(
      g,
      "M-8-46H8V-30C10-18 28-14 28 4V34C28 40 24 42 20 42H-20C-24 42-28 40-28 34V4C-28-14-10-18-8-30Z",
      lin(g, -28, 0, 28, 0, [
        [0, "#ffb648"],
        [0.35, "#e07f18"],
        [1, "#7c3205"],
      ]),
      "#5a2204",
      2,
    );
    path(g, "M-7-45H7V-32H-7Z", "rgba(255,235,200,.5)");
    rect(g, -10, -58, 20, 13, "#d8202c", 2.5);
    for (const x of [-6, -2, 2, 6])
      line(
        g,
        [
          [x, -56],
          [x, -47],
        ],
        1,
        "rgba(80,0,5,.5)",
      );
    rect(g, -22, 2, 44, 32, "#fff7ea", 3);
    g.strokeStyle = "#c2202c";
    g.lineWidth = 1.2;
    g.beginPath();
    g.roundRect(-20, 4, 40, 28, 2);
    g.stroke();
    at(g, 0, 18, 0.58, 0, (u) => path(u, LEAF, "#d8202c"));
    path(g, "M-22-4C-22-12-12-14-9-20", null, "rgba(255,250,225,.75)", 3);
  });
};
export default villeneuve;
