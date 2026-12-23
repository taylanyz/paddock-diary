import { sunAt } from "../engine";
import { TAU, rnd, layer, even, near, pick } from "../kit";

/* Barcelona: broken-tile mosaic; every tile is a Voronoi cell. */
const theme = {
  cls: "u-mozaik",
  title: "<b>Barcelona</b>Circuit de Catalunya",
  flat: 1,
  fit: 1,
  tilt: 1,
  box: [0.08, 0.27, 0.84, 0.22],
  ground: "#10265c",
  ink: "#fff",
  full(o) {
    const { g, W, H, P, t, c, a } = o,
      u = W / 396,
      d = g.getTransform().a,
      S = sunAt(c, W, H),
      sx = S.x,
      sy = H * 0.125;
    const L = layer(o, "m", Math.round(W * d), Math.round(H * d), (q) => {
      q.scale(d, d);
      q.fillStyle = "#e9e2d2";
      q.fillRect(0, 0, W, H);
      q.fillStyle = "#081433";
      q.fillRect(0, H * 0.555, W, H);
      const hd = q.createLinearGradient(0, 0, W * 0.55, 0);
      hd.addColorStop(0, "#0d3a72");
      hd.addColorStop(0.7, "#0d3a72");
      hd.addColorStop(1, "rgba(13,58,114,0)");
      q.fillStyle = hd;
      q.fillRect(0, 0, W, H * 0.16);
      const E = even(P, 220),
        s = 17 * u,
        nx = Math.ceil(W / s) + 4,
        ny = Math.ceil(H / s) + 4,
        seed = (i, j) => [(i - 2 + 0.12 + 0.76 * rnd(i, j)) * s, (j - 2 + 0.12 + 0.76 * rnd(j + 50, i)) * s];
      a._t = [];
      for (let i = 1; i < nx; i++)
        for (let j = 1; j < ny; j++) {
          const [x, y] = seed(i, j);
          let G = [
            [x - s * 2, y - s * 2],
            [x + s * 2, y - s * 2],
            [x + s * 2, y + s * 2],
            [x - s * 2, y + s * 2],
          ];
          for (let p = -2; p <= 2; p++)
            for (let r = -2; r <= 2; r++) {
              if (!p && !r) continue;
              const [X, Y] = seed(i + p, j + r),
                nx2 = X - x,
                ny2 = Y - y,
                m = (X * X + Y * Y - x * x - y * y) / 2,
                f = (v) => v[0] * nx2 + v[1] * ny2 - m,
                O = [];
              G.forEach((A, k) => {
                const B = G[(k + 1) % G.length],
                  fa = f(A),
                  fb = f(B);
                if (fa <= 0) O.push(A);
                if (fa * fb < 0) {
                  const z = fa / (fa - fb);
                  O.push([A[0] + (B[0] - A[0]) * z, A[1] + (B[1] - A[1]) * z]);
                }
              });
              G = O;
              if (!G.length) break;
            }
          if (G.length < 3) continue;
          const cx = G.reduce((v, p) => v + p[0], 0) / G.length,
            cy = G.reduce((v, p) => v + p[1], 0) / G.length,
            [D] = near(E, cx, cy),
            v = rnd(i * 3, j * 7),
            sd = Math.hypot(cx - sx, cy - sy) / (W * 0.075),
            sa = Math.atan2(cy - sy, cx - sx);
          let col;
          if (sd < 1) col = pick(["#ffd21f", "#ffb400", "#ffe26b"], v);
          else if (sd < 1.95 && Math.cos(sa * 8) > -0.1) col = pick(["#ff8a1f", "#f2661b", "#ffb400"], v);
          else if (cy > H * 0.555)
            col =
              v > 0.94
                ? pick(["#1f8a9a", "#e0a526", "#c8341f"], rnd(i, j + 3))
                : pick(["#10265c", "#15317a", "#0c1d49", "#1a3c8f"], v);
          else if (cy < H * 0.16 && cx < W * 0.45) col = pick(["#1a56a3", "#174f99", "#1f5fb0"], v);
          else if (cy < H * 0.19 && D > W * 0.12) col = pick(["#1f63b5", "#2f7fd0", "#174f99", "#256fc0"], v);
          else {
            const b = Math.floor(D / (W * 0.052));
            col = pick(
              [
                ["#f7f1df", "#efe4c4", "#fffaf0"],
                ["#ffcf33", "#f7b21b", "#ffe07a"],
                ["#ef7a1a", "#e0561b", "#f79a3c"],
                ["#1d9a6c", "#2cb882", "#147a55"],
                ["#16a0b4", "#38bccb", "#0f7f94"],
                ["#1f63b5", "#2f7fd0", "#174f99"],
              ][Math.min(5, b)],
              v,
            );
          }
          q.beginPath();
          G.forEach((p, k) => {
            const X = cx + (p[0] - cx) * 0.89,
              Y = cy + (p[1] - cy) * 0.89;
            k ? q.lineTo(X, Y) : q.moveTo(X, Y);
          });
          q.closePath();
          q.fillStyle = col;
          q.fill();
          q.save();
          q.clip();
          const z = q.createLinearGradient(cx - s / 2, cy - s / 2, cx + s / 2, cy + s / 2);
          z.addColorStop(0, "rgba(255,255,255,.34)");
          z.addColorStop(0.45, "rgba(255,255,255,0)");
          z.addColorStop(1, "rgba(0,0,0,.22)");
          q.fillStyle = z;
          q.fillRect(cx - s, cy - s, s * 2, s * 2);
          q.restore();
          a._t.push([cx, cy, v]);
        }
      const n = Math.round(E.len / (12 * u)),
        F = even(P, n);
      q.lineJoin = "round";
      q.strokeStyle = "#e9e2d2";
      q.lineWidth = 17 * u;
      q.beginPath();
      E.forEach((e, i) => (i ? q.lineTo(e.x, e.y) : q.moveTo(e.x, e.y)));
      q.closePath();
      q.stroke();
      F.forEach((e, i) => {
        q.save();
        q.translate(e.x, e.y);
        q.rotate(Math.atan2(e.ty, e.tx) + (rnd(i, 2) - 0.5) * 0.16);
        const w = 10.4 * u,
          h = (12 + 2 * rnd(i, 4)) * u;
        q.fillStyle = pick(["#aa151b", "#c91d24", "#8f1016", "#d8323a"], rnd(i, 1));
        q.fillRect(-w / 2, -h / 2, w, h);
        q.fillStyle = "rgba(255,255,255,.35)";
        q.fillRect(-w / 2 + 1.4 * u, -h / 2 + 1.4 * u, w - 2.8 * u, 2.2 * u);
        q.restore();
      });
    });
    g.drawImage(L, 0, 0, W, H);
    if (t)
      for (const [x, y, v] of a._t) {
        const b = (x + y * 0.6 - t * 9 * u) % (W * 1.6),
          k = Math.exp(-((((b + W * 1.6) % (W * 1.6)) - W * 0.3) ** 2) / (900 * u * u));
        if (k > 0.05 && v > 0.3) {
          g.fillStyle = `rgba(255,255,255,${0.6 * k * v})`;
          g.beginPath();
          g.arc(x - 3 * u, y - 3 * u, 3.4 * u, 0, TAU);
          g.fill();
        }
      }
  },
};
export default theme;
