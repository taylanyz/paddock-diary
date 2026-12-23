import { TAU, rnd, lin } from "../kit";
import { at, circ, ell, line, path } from "../shapes";
import { rect } from "./shared";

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
export default suzuka;
