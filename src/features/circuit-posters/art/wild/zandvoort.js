import { TAU, rnd, even, near, pick } from "../kit";

/* Zandvoort: painted in thick, swirling strokes that flow along the track. */
const theme = {
  cls: "u-firca",
  title: "<b>Zandvoort</b>Circuit Park",
  flat: 1,
  tilt: 0.8,
  box: [0.14, 0.24, 0.72, 0.31],
  ground: "#13265a",
  full(o) {
    const { g, W, H, P, t, a } = o,
      u = W / 396,
      sx = W * 0.56,
      sy = H * 0.115;
    if (a._w !== W) {
      a._w = W;
      const E = even(P, 260);
      a._E = E;
      a._s = [];
      const V = [
          [sx, sy, W * 0.24, 1],
          [W * 0.12, H * 0.27, W * 0.15, -1],
          [W * 0.93, H * 0.33, W * 0.13, 1],
        ],
        st = 6.6 * u;
      for (let y = -8; y < H + 8; y += st)
        for (let x = -8; x < W + 8; x += st) {
          const k = a._s.length,
            px = x + (rnd(k, 1) - 0.5) * st * 1.5,
            py = y + (rnd(k, 2) - 0.5) * st * 1.5,
            [d, e] = near(E, px, py);
          let vx = 1.1 + 0.2 * Math.sin(py / 30),
            vy = 0.55 * Math.sin((px / 46) * u + py / 60);
          const w = 2.6 * Math.exp(-d / (W * 0.1));
          const sg = Math.sign(e.tx || 1);
          vx += e.tx * sg * w;
          vy += e.ty * sg * w;
          let vor = 0;
          for (const [cx, cy, r, s] of V) {
            const q = Math.hypot(px - cx, py - cy),
              m = 4 * Math.exp(-((q / r) ** 2));
            vor = Math.max(vor, m / 4);
            vx += (-(py - cy) / (q || 1)) * m * s;
            vy += ((px - cx) / (q || 1)) * m * s;
          }
          const sd = Math.hypot(px - sx, py - sy) / (W * 0.05),
            v = rnd(k, 3);
          let col;
          if (sd < 1.15) col = pick(["#fff3b0", "#ffd84a", "#ffc21f"], v);
          else if (sd < 4.4 && (Math.floor(sd * 1.5) % 2 || v < 0.25))
            col = pick(["#ffd84a", "#f3b72e", "#f7e58c", "#e8963a"], v);
          else if (d < W * 0.055) col = pick(["#e9c46a", "#d9a441", "#f4dd9a", "#c98a3a"], v);
          else if (d < W * 0.1) col = pick(["#7fae8e", "#5a9a94", "#c9c27a", "#3f7f9a"], v);
          else if (py > H * 0.55) col = pick(["#13265a", "#182f6d", "#0f1f4c", "#1d3a80"], v);
          else {
            const f = Math.max(0, 1 - py / (H * 0.55));
            col = pick(
              f > 0.45
                ? ["#2b63b8", "#4f93d8", "#8cc4e8", "#1f4c9c", "#dfeef2"]
                : ["#1d3f8f", "#2b63b8", "#3f7fc4", "#17336f"],
              v,
            );
          }
          a._s.push([
            px,
            py,
            Math.atan2(vy, vx),
            col,
            (9 + 8 * rnd(k, 4)) * u,
            (2.6 + 2 * rnd(k, 5)) * u,
            rnd(k, 6) * TAU,
          ]);
        }
      a._s.sort((p, q) => rnd(p[0]) - rnd(q[0]));
    }
    g.fillStyle = "#13265a";
    g.fillRect(0, 0, W, H);
    g.lineCap = "round";
    for (const [x, y, an, col, l, w, ph] of a._s) {
      const s = Math.sin(t / 14 + ph) * (t ? 3.2 * u : 0),
        cx = Math.cos(an),
        sy2 = Math.sin(an),
        X = x + cx * s,
        Y = y + sy2 * s;
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(X - (cx * l) / 2, Y - (sy2 * l) / 2);
      g.quadraticCurveTo(X - sy2 * 2, Y + cx * 2, X + (cx * l) / 2, Y + (sy2 * l) / 2);
      g.stroke();
    }
    g.lineJoin = "round";
    for (const [w, col] of [
      [19, "#0f1f4c"],
      [13, "#c8460c"],
    ]) {
      g.lineWidth = w * u;
      g.strokeStyle = col;
      g.beginPath();
      a._E.forEach((e, i) => (i ? g.lineTo(e.x, e.y) : g.moveTo(e.x, e.y)));
      g.closePath();
      g.stroke();
    }
    a._E.forEach((e, i) => {
      for (let k = 0; k < 3; k++) {
        const v = (rnd(i, k) - 0.5) * 9 * u,
          x = e.x - e.ty * v,
          y = e.y + e.tx * v,
          l = (6 + 6 * rnd(i, k + 9)) * u;
        g.strokeStyle = pick(["#ff7a1a", "#ff9a3c", "#f2661b", "#ffc27a", "#fff0d0"], rnd(i, k + 5));
        g.lineWidth = 3 * u;
        g.beginPath();
        g.moveTo(x - (e.tx * l) / 2, y - (e.ty * l) / 2);
        g.lineTo(x + (e.tx * l) / 2, y + (e.ty * l) / 2);
        g.stroke();
      }
    });
    const f = g.createLinearGradient(0, 0, W * 0.62, 0);
    f.addColorStop(0, "rgba(15,31,76,.86)");
    f.addColorStop(0.55, "rgba(15,31,76,.6)");
    f.addColorStop(1, "rgba(15,31,76,0)");
    g.fillStyle = f;
    g.fillRect(0, 0, W * 0.62, H * 0.15);
  },
};
export default theme;
