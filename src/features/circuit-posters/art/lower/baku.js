import { rnd } from "../kit";

/* The carpet goes on, knot by knot (3 units each): flame towers, a pomegranate, a buta, and the hooked border. */
const POME = [
  "......o..o..o.....",
  "......oo.o.oo.....",
  ".......ooooo......",
  "........ooo.......",
  "......rrrrrrr.....",
  "....rrrrrrrrrrr...",
  "...rrwrrccccrrrr..",
  "..rrwrrcRsRscrrrr.",
  "..rwrrcsRsRsRcrrr.",
  ".rrrrrcRsRsRscrrrr",
  ".rrrrrcsRsRsRcrrrr",
  ".rrrrrcRsRsRscrrrr",
  "..rrrrrcRsRscrrrr.",
  "..rrrrrrccccrrrrr.",
  "...rrrrrrrrrrrrr..",
  "....rrrrrrrrrrr...",
  "......rrrrrrr.....",
];
const baku = (q, done) => {
  const cs = 3,
    C = {
      r: "#c2273a",
      R: "#e8404e",
      s: "#ff9a8a",
      c: "#eedfb9",
      o: "#cf8f2e",
      w: "#fff6dc",
      t: "#2b7a78",
      n: "#1b2347",
      b: "#2f4a8f",
      k: "#1a1216",
    };
  const kn = (i, j, c) => {
    q.fillStyle = c;
    q.fillRect(i * cs, j * cs, cs + 0.3, cs + 0.3);
    q.fillStyle = `rgba(0,0,0,${0.06 + 0.12 * rnd(i, j)})`;
    q.fillRect(i * cs, j * cs, cs, cs);
    q.fillStyle = "rgba(0,0,0,.2)";
    q.fillRect(i * cs, (j + 0.78) * cs, cs, cs * 0.22);
    q.fillRect((i + 0.82) * cs, j * cs, cs * 0.18, cs);
    q.fillStyle = "rgba(255,255,255,.1)";
    q.fillRect(i * cs, j * cs, cs * 0.5, cs * 0.4);
  };
  const map = (M, x, y) => M.forEach((r, j) => [...r].forEach((k, i) => C[k] && kn(x + i, y + j, C[k])));
  /* flames: each tower swells from its foot and narrows to a bent tip */
  for (const [x, top, w, lean] of [
    [53, 165, 5, 3],
    [66, 159, 6, 2],
    [79, 165, 5, -3],
  ])
    for (let j = top; j < 185; j++) {
      const f = (j - top) / (185 - top),
        h = Math.round(w * Math.min(1, 0.05 + Math.sin(Math.min(1, f * 1.15) * 1.57) ** 1.3)),
        m = x + Math.round(lean * (1 - f) ** 2 * 1.6),
        hot = ["#ffe08a", "#ffc24a", "#f59a2e", "#e2682a", "#c23c2a"][Math.min(4, Math.floor(f * 5.4))];
      for (let i = -h; i <= h; i++)
        kn(m + i, j, Math.abs(i) === h ? C.k : i === Math.round(h * 0.3) ? C.o : i < 0 && i === -h + 1 ? C.w : hot);
    }
  /* a small city, then the borders */
  for (let i = 0; i < 132; i++) {
    const b = Math.floor(i / 6),
      h = 2 + Math.floor(rnd(b, 5) * 5);
    if (i < 6 || i > 125 || (i > 40 && i < 92)) continue;
    for (let j = 185 - h; j < 185; j++)
      if (!done || h < 6) kn(i, j, i % 6 === 5 ? C.k : (i % 6) % 2 && (j + b) % 2 ? C.o : C.n);
  }
  for (let j = 185; j < 207; j++)
    for (let i = 0; i < 132; i++) {
      const v = j - 185;
      let c = C.n;
      if (v === 0 || v === 13) c = C.c;
      else if (v === 1 || v === 12) c = C.k;
      else if (v < 12) {
        const a = Math.abs((i % 12) - 6),
          b = Math.abs(v - 6.5);
        c = a + b < 2 ? C.w : a + b < 3.6 ? C.r : a + b < 5 ? C.o : a + b > 9 ? C.t : C.n;
      } else if (v < 18) c = (i + v) % 6 < 3 ? C.r : C.c;
      else c = i % 2 ? C.c : "#7a1522";
      kn(i, j, c);
    }
  if (done) return;
  map(POME, 17, 163);
  map([".tt...", "tttt..", ".tttt.", "..tttt", "....tt"], 34, 168);
  /* the buta: a drop with a curled tip, in rings */
  const spine = [
    [0, 5, 7.4],
    [0.6, 1, 6.4],
    [1.6, -3, 4.6],
    [3.2, -6.4, 2.9],
    [5.8, -8.6, 1.8],
    [8.4, -8.2, 1.2],
  ];
  for (let j = -12; j < 14; j++)
    for (let i = -9; i < 11; i++) {
      let d = 9;
      for (let k = 0; k < 5; k++)
        for (let u = 0; u < 1; u += 0.2) {
          const [a, b] = [spine[k], spine[k + 1]],
            p = a.map((v, n) => v + (b[n] - v) * u);
          d = Math.min(d, Math.hypot(i - p[0], j - p[1]) - p[2]);
        }
      if (d < 0) kn(104 + i, 173 + j, d > -1.1 ? C.c : d > -2.2 ? C.k : d > -3.8 ? C.t : d > -5 ? C.o : C.r);
    }
  for (const [x, y] of [
    [12, 168],
    [90, 164],
    [120, 172],
    [44, 162],
  ])
    for (const [a, b] of [
      [0, 0],
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      kn(x + a, y + b, a || b ? C.o : C.w);
};
export default baku;
