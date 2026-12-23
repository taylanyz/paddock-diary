import { rnd } from "../kit";

/* The high-score table gets its arcade: a neon city and grid behind, a cup beside each row. Pixels of 2.75 units. */
const S = 396 / 144;
const CUP = [
  "ooooooooooo",
  "o#o+####o#o",
  "o#o+####o#o",
  ".oo+####oo.",
  "..o+####o..",
  "...o+##o...",
  "....o##o...",
  ".....oo....",
  "....o##o...",
  "...o####o..",
  "...oooooo..",
];
const miami = (q) => {
  const px = (x, y, w, h, c) => {
    q.fillStyle = c;
    q.fillRect(x * S, y * S, w * S + 0.3, h * S + 0.3);
  };
  const map = (M, x, y, C) => M.forEach((r, j) => [...r].forEach((k, i) => C[k] && px(x + i, y + j, 1, 1, C[k])));
  /* skyline */
  for (let i = 0; i < 26; i++) {
    const x = i * 6 - 3,
      h = 6 + Math.floor(rnd(i, 3) * 22),
      w = 4 + Math.floor(rnd(i, 4) * 3),
      y = 206 - h;
    px(x, y, w, h, i % 2 ? "#2a0f5e" : "#36126e");
    px(x, y, w, 1, i % 3 ? "#c22a9a" : "#19a6c1");
    for (let j = y + 2; j < 206; j += 3)
      for (let k = 1; k < w - 1; k += 2)
        if (rnd(i * 9 + k, j) > 0.55)
          px(x + k, j, 1, 1, rnd(k, j + i) > 0.5 ? "rgba(255,243,107,.5)" : "rgba(255,111,176,.5)");
  }
  /* neon floor */
  px(0, 206, 144, 20, "#1b0848");
  px(0, 206, 144, 1, "#ff2e88");
  for (const y of [208, 211, 215, 221]) px(0, y, 144, 1, "rgba(25,198,209,.55)");
  for (let i = -12; i < 13; i++)
    for (let y = 207; y < 226; y++) px(Math.round(72 + i * (7 + (y - 207) * 0.75)), y, 1, 1, "rgba(255,46,136,.5)");
  /* a panel behind the table, framed like a cabinet screen */
  q.fillStyle = "rgba(13,2,33,.62)";
  q.fillRect(2 * S, 172 * S, 140 * S, 50 * S);
  for (const [c, o] of [
    ["#ff2e88", 0],
    ["#19c6d1", 1],
  ]) {
    px(1 + o, 171 + o, 142 - 2 * o, 1, c);
    px(1 + o, 222 - o, 142 - 2 * o, 1, c);
    px(1 + o, 171 + o, 1, 52 - 2 * o, c);
    px(142 - o, 171 + o, 1, 52 - 2 * o, c);
  }
  for (const [x, y] of [
    [1, 171],
    [142, 171],
    [1, 222],
    [142, 222],
  ])
    px(x - 1, y - 1, 3, 3, "#fff36b");
  for (const y of [188, 204]) for (let x = 10; x < 134; x += 3) px(x, y, 1, 1, "rgba(255,255,255,.28)");
  [
    ["#fff36b", "#c98a12", "#fffbe0"],
    ["#cfe9f5", "#5b87a8", "#ffffff"],
    ["#ff9a5c", "#a8432a", "#ffd9b8"],
  ].forEach(([a, b, c], i) => map(CUP, 74, 175 + i * 16, { "#": a, o: b, "+": c }));
};
export default miami;
