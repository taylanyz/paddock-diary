import { rgb, css, sunAt } from "../engine";
import { rnd, layer, even } from "../kit";
import woven from "../lower/baku";

/* Baku: a knotted carpet; the track is woven in as its medallion. */
const theme = {
  cls: "u-hali",
  title: "<b>Baku</b><span>City Circuit</span>",
  flat: 1,
  tilt: 0.8,
  box: [0.2, 0.245, 0.6, 0.22],
  ground: "#6f1420",
  ink: "#f1e3c2",
  full(o) {
    const { g, W, H, P, t, c } = o,
      d = g.getTransform().a,
      N = 132,
      cs = W / N,
      M = Math.ceil(H / cs);
    const done = c.top.length === 3;
    const L = layer(o, done ? "h-podyum" : "h", Math.round(W * d), Math.round(H * d), (q) => {
      const R = "#8e1b2a",
        D = "#1b2347",
        C = "#eedfb9",
        O = "#cf8f2e",
        Tq = "#2b7a78",
        B = "#2f4a8f",
        K = "#1a1216";
      const lo = layer(o, "lo", N, M, (z) => {
        const E = P.map((p) => [p.x / cs, p.t / cs]),
          line = (w, col) => {
            z.strokeStyle = col;
            z.lineWidth = w;
            z.lineJoin = "round";
            z.beginPath();
            E.forEach((e, i) => (i ? z.lineTo(...e) : z.moveTo(...e)));
            z.closePath();
            z.stroke();
          };
        line(7, "#00f");
        line(3.6, "#f00");
        z.fillStyle = "#0f0";
        z.textAlign = "left";
        z.textBaseline = "alphabetic";
        z.font = `800 ${Math.round(N * 0.27)}px "Barlow Condensed"`;
        z.fillText("BAKU", 6, M * 0.7);
      })
        .getContext("2d")
        .getImageData(0, 0, N, M).data;
      const E = even(P, 150).map((e) => [e.x / cs, e.y / cs]),
        y0 = Math.round(M * 0.185),
        y1 = Math.round(M * 0.535),
        S = sunAt(c, W, H),
        sx = S.x / cs,
        sy = M * 0.095;
      const buta = [
          "....##..",
          "...####.",
          "..##..##",
          ".##.##.#",
          ".#.####.",
          "##.#..#.",
          "##.##.#.",
          ".##..##.",
          "..####..",
        ],
        star = [
          "....#....",
          ".#..#..#.",
          "..#####..",
          "..##.##..",
          "#####.###",
          "..##.##..",
          "..#####..",
          ".#..#..#.",
          "....#....",
        ];
      const stamp = (m, i, j, x, y, f) => {
        const r = m[j - y],
          k = f ? m[0].length - 1 - (i - x) : i - x;
        return r && r[k] === "#";
      };
      const col = (i, j) => {
        const k = (j * N + i) * 4,
          on = lo[k + 3] > 120;
        if (on && lo[k + 1] > 120) return C;
        if (j < y0 - 1) {
          const s = Math.hypot(i - sx, j - sy),
            an = Math.atan2(j - sy, i - sx);
          if (s < 6.6) return O;
          if (s < 8) return D;
          if (s < 12.5 && Math.cos(an * 8) > 0.25) return O;
          return (i + j * 3) % 23 === 0 || ((i - j * 3) % 29 === 0 && i % 2) ? B : D;
        }
        if (j <= y1) {
          const b = Math.min(i - 1, N - 2 - i, j - y0, y1 - j);
          if (b < 0) return K;
          if (b < 1) return C;
          if (b < 2) return K;
          if (b < 10) {
            const al = j - y0 < 10 || y1 - j < 10 ? i : j,
              p = (((al % 12) + 12) % 12) - 5.5,
              r = Math.abs(p) + Math.abs(b - 5.5);
            return r < 1.6 ? C : r < 3 ? O : r < 4.2 ? K : r < 5.4 ? Tq : R;
          }
          if (b < 11) return K;
          if (b < 13) return (i + j) % 4 < 2 ? C : D;
          if (b < 14) return K;
          if (on) return lo[k] > 120 ? C : K;
          for (const [x, y, f] of [
            [17, y0 + 17, 0],
            [N - 25, y0 + 17, 1],
            [17, y1 - 25, 0],
            [N - 25, y1 - 25, 1],
          ])
            if (stamp(buta, i, j, x, y, f)) return O;
          let m = 1e9;
          for (const e of E) {
            const q =
              Math.max(Math.abs(e[0] - i), Math.abs(e[1] - j)) * 0.62 +
              (Math.abs(e[0] - i) + Math.abs(e[1] - j)) * 0.38;
            if (q < m) m = q;
          }
          const z = Math.floor((m - 3.5) / 2.4);
          return z < 0
            ? R
            : z === 0
              ? R
              : z === 1
                ? O
                : z === 2
                  ? K
                  : z === 3
                    ? Tq
                    : z === 4
                      ? C
                      : z === 5
                        ? K
                        : (i * 2 + j) % 9 === 0 && j % 3 === 0
                          ? O
                          : B;
        }
        if (j >= y1 + 1) {
          const gx = (i + 4) % 26,
            gy = (j - y1 + 3) % 22,
            odd = Math.floor((j - y1 + 3) / 22) % 2,
            x = (gx + odd * 13) % 26;
          return stamp(star, x, gy, 8, 6, 0) ? "#83202c" : R === "x" ? R : "#6f1420";
        }
        return K;
      };
      q.scale(d, d);
      for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
          const v = 0.86 + 0.2 * rnd(i, j) + 0.05 * Math.sin(j * 1.7),
            k = rgb(col(i, j)).map((z) => Math.min(255, z * v));
          q.fillStyle = css(k);
          q.fillRect(i * cs, j * cs, cs + 0.4, cs + 0.4);
          q.fillStyle = "rgba(0,0,0,.2)";
          q.fillRect(i * cs, (j + 0.78) * cs, cs, cs * 0.22);
          q.fillRect((i + 0.82) * cs, j * cs, cs * 0.18, cs);
          q.fillStyle = "rgba(255,255,255,.09)";
          q.fillRect(i * cs, j * cs, cs * 0.5, cs * 0.4);
        }
      q.save();
      q.scale(W / 396, W / 396);
      woven(q, done);
      q.restore();
    });
    if (!t) {
      g.drawImage(L, 0, 0, W, H);
      return;
    } /* a ripple, as if the carpet were shaken */
    for (let y = 0; y < H; y += 3) {
      const a = Math.min(1, t / 30) * Math.sin(y / 42 - t / 9) * 4 * (y / H);
      g.drawImage(L, 0, y * d, L.width, 3 * d, a - 5 * (y / H), y, W + 10 * (y / H), 3.4);
    }
  },
};
export default theme;
