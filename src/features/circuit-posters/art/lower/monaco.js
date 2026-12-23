import { TAU, lin, rad } from "../kit";
import { at, circ, ell, path, poly } from "../shapes";
import { glow, star } from "./shared";

/* The jeweller's case: draped velvet, a string of pearls, a tiara and a ring. Everything keeps inside the gold frame. */
const gem = (g, x, y, r, a, b, c) => {
  const p = (k, m) => [x + Math.cos((k * TAU) / 8 + TAU / 16) * r * m, y + Math.sin((k * TAU) / 8 + TAU / 16) * r * m];
  for (let k = 0; k < 8; k++) poly(g, [p(k, 1), p(k + 1, 1), p(k + 1, 0.55), p(k, 0.55)], [a, b, c, b][k % 4]);
  poly(
    g,
    [0, 1, 2, 3, 4, 5, 6, 7].map((k) => p(k, 0.55)),
    a,
  );
  poly(g, [p(5, 0.45), p(6, 0.45), [x, y]], "rgba(255,255,255,.8)");
};
const monaco = (q, done) => {
  q.save();
  q.beginPath();
  q.rect(14.5, 470, 367, 136.5);
  q.clip();
  glow(q, 520, 220, 68, [
    [0, "rgba(214,60,100,.4)"],
    [1, "rgba(60,8,26,0)"],
  ]);
  /* swags of velvet */
  for (const [y, d, c0, c1] of [
    [536, 26, "#8e1f41", "#4a0c20"],
    [566, 24, "#a52a4e", "#5a1028"],
  ])
    for (let i = 0; i < 4; i++) {
      const x = i * 100 - 2 + (y > 550 ? -50 : 0),
        w = 100;
      for (const X of y > 550 ? [x, x + (i === 3 ? 100 : 0)] : [x]) {
        path(
          q,
          `M${X} ${y - 6}Q${X + w / 2} ${y + d * 2} ${X + w} ${y - 6}V640H${X}Z`,
          lin(q, 0, y - 10, 0, y + 60, [
            [0, c0],
            [1, c1],
          ]),
        );
        for (let k = 1; k < 5; k++)
          path(
            q,
            `M${X + 3 * k} ${y - 4 + k * 3}Q${X + w / 2} ${y + d * 2 - k * 9 + 22} ${X + w - 3 * k} ${y - 4 + k * 3}`,
            null,
            k % 2 ? "rgba(255,170,190,.2)" : "rgba(30,0,10,.35)",
            2,
          );
        path(q, `M${X} ${y - 6}Q${X + w / 2} ${y + d * 2} ${X + w} ${y - 6}`, null, "#c9a24e", 1.6);
      }
    }
  /* pearls */
  const string = (f, n, r) => {
    for (let i = 0; i <= n; i++) {
      const [x, y] = f(i / n);
      circ(q, x + 1, y + 2, r, "rgba(20,0,8,.5)");
      circ(
        q,
        x,
        y,
        r,
        rad(q, x - r * 0.3, y - r * 0.4, 0.3, r * 1.3, [
          [0, "#fff"],
          [0.6, "#f1e6e2"],
          [1, "#b39aa4"],
        ]),
      );
    }
  };
  string((t) => [12 + t * 372, 482 + 46 * (1 - (2 * t - 1) ** 2)], 56, 3.1);
  path(q, "M198 528V533", null, "#e9d8a6", 2);
  if (!done) {
    at(q, 76, 527, 1, 0, (g) => {
      ell(g, 0, 21, 48, 6, "rgba(20,0,8,.55)");
      const au = lin(g, 0, -40, 0, 20, [
        [0, "#fff3c4"],
        [0.5, "#e0b85a"],
        [1, "#9a6f22"],
      ]);
      path(
        g,
        "M-46 12C-44-6-42-12-44-20C-34-18-32-8-28-6C-26-18-24-24-26-32C-16-28-14-16-10-14C-8-28-4-36 0-46C4-36 8-28 10-14C14-16 16-28 26-32C24-24 26-18 28-6C32-8 34-18 44-20C42-12 44-6 46 12C30 22-30 22-46 12Z",
        au,
        "#6b4710",
        1.6,
      );
      path(
        g,
        "M-36 8C-36-2-32-2-30 6M-20 8C-22-6-14-8-12 8M20 8C22-6 14-8 12 8M36 8C36-2 32-2 30 6",
        "#5a1028",
        "#6b4710",
        1,
      );
      path(g, "M-46 11C-30 20 30 20 46 11", null, "#fff3c4", 2);
      gem(g, 0, -14, 8.5, "#ff5a6e", "#e0203a", "#8e0a20");
      for (const [x, y] of [
        [-26, -34],
        [26, -34],
        [0, -49],
      ]) {
        circ(g, x, y, 4.4, "#6b4710");
        circ(g, x, y, 3.8, "#f6ecea");
        circ(g, x - 1, y - 1.2, 1.3, "#fff");
      }
      for (const x of [-44, 44]) circ(g, x, -21, 2.8, "#f6ecea");
      for (let i = -4; i < 5; i++) gem(g, i * 9.6, 14.5 - Math.abs(i) * 0.75, 3.6, "#fff", "#d3ecff", "#8fb9e0");
    });
    at(q, 314, 544, 1, 0, (g) => {
      ell(g, 0, 24, 44, 6, "rgba(20,0,8,.55)");
      path(g, "M-32-10L-37-50Q-36-56-30-56H30Q36-56 37-50L32-10Z", "#152a5c", "#e0b85a", 1.6);
      path(
        g,
        "M-27-13L-31-49H31L27-13Z",
        lin(g, 0, -50, 0, -12, [
          [0, "#f3ead8"],
          [1, "#cdbfa4"],
        ]),
      );
      g.fillStyle = "#8a7448";
      g.font = '700 7px "U Bodoni"';
      g.textAlign = "center";
      g.fillText("MONACO", 0, -40);
      path(g, "M-37-10H37L33 22Q32 25 28 25H-28Q-32 25-33 22Z", "#1d3a7a", "#e0b85a", 1.6);
      ell(g, 0, -10, 35, 6, "#f3ead8");
      ell(g, 0, -9, 26, 3.4, "#b9a985");
      path(g, "M-11-10C-14-30 14-30 11-10", null, "#8a5e14", 4.6);
      path(g, "M-11-10C-14-30 14-30 11-10", null, "#f3d487", 2.8);
      gem(g, 0, -29, 9, "#8af0b8", "#1fae6a", "#0b6a3e");
      circ(g, 0, 7, 3, "#e0b85a");
    });
    for (const [x, y, s] of [
      [76, 508, 5],
      [322, 509, 4.5],
      [44, 497, 3],
      [118, 520, 3],
      [286, 538, 3],
    ])
      star(q, x + 6, y - 6, s, "rgba(255,255,255,.95)", 4, 0.22);
  }
  q.restore();
};
export default monaco;
