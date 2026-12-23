import { TAU, kit, paint, rope, rad } from "../kit";
import { lower } from "../lower/index";

/* Madrid: painted on a folding fan; the lap folds with the pleats. */
const theme = {
  cls: "u-yelpaze",
  title: "<b>Madrid</b>Madring",
  flat: 1,
  fit: 1,
  tilt: 1,
  box: [0.165, 0.2, 0.67, 0.215],
  ground: "#7c0f22",
  ink: "#fff0cf",
  full(o) {
    const K = kit(o, 480),
      { g, h, E, t } = K,
      cx = 198,
      cy = h * 0.508,
      R = 212,
      r = 54,
      N = 26,
      op = 1 - 0.62 * (0.5 - 0.5 * Math.cos(t / 26)),
      A = Math.PI * 0.98 * op,
      a0 = -Math.PI / 2 - A / 2,
      P = (a, q) => [cx + Math.cos(a) * q, cy + Math.sin(a) * q];
    paint(K, "duvar", (q) => {
      q.fillStyle = rad(q, cx, h * 0.34, 20, 400, [
        [0, "#f6b63c"],
        [0.6, "#e08a1e"],
        [1, "#b45712"],
      ]);
      q.fillRect(0, 0, 396, h);
      q.globalAlpha = 0.16;
      for (let y = 0, j = 0; y < h * 0.56; y += 44, j++)
        for (let i = -1; i < 10; i++) {
          const x = i * 44 + (j % 2) * 22;
          q.fillStyle = "#8c1a18";
          q.beginPath();
          for (let k = 0; k < 4; k++) {
            q.moveTo(x + 22, y + 22);
            q.ellipse(
              x + 22 + Math.cos((k * Math.PI) / 2) * 11,
              y + 22 + Math.sin((k * Math.PI) / 2) * 11,
              11,
              5,
              (k * Math.PI) / 2,
              0,
              TAU,
            );
          }
          q.fill();
        }
      q.globalAlpha = 1;
      q.fillStyle = "#7c0f22";
      q.fillRect(0, h * 0.528, 396, h);
      q.fillStyle = "#e8b64c";
      q.fillRect(0, h * 0.528, 396, 3);
    });
    g.save();
    g.translate(5, 9);
    g.fillStyle = "rgba(80,20,5,.35)";
    g.beginPath();
    g.arc(cx, cy, R, a0, a0 + A);
    g.arc(cx, cy, r, a0 + A, a0, true);
    g.fill();
    g.restore();
    /* sticks, then pleats */
    for (let i = 0; i <= N / 2; i++) {
      const a = a0 + (A * i) / (N / 2);
      g.strokeStyle = i % (N / 2) ? "#5a2a12" : "#3a1608";
      g.lineWidth = i % (N / 2) ? 6 : 9;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(...P(a + Math.PI, 9));
      g.lineTo(...P(a, r + 4));
      g.stroke();
      g.strokeStyle = "#d79a4a";
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(...P(a, 18));
      g.lineTo(...P(a, r - 6));
      g.stroke();
    }
    for (let i = 0; i < N; i++) {
      const a = a0 + (A * i) / N,
        b = a + A / N + 0.003;
      g.fillStyle = i % 2 ? "#c8142c" : "#a30d22";
      g.beginPath();
      g.moveTo(...P(a, r));
      for (let k = 0; k <= 1; k++) g.lineTo(...P(k ? b : a, R + ((i + k) % 2) * 3));
      g.lineTo(...P(b, r));
      g.fill();
    }
    /* gold hem, lace and carnations fold too */
    const arc = (q, w, c1, ds) => {
      g.save();
      g.strokeStyle = c1;
      g.lineWidth = w;
      if (ds) g.setLineDash(ds);
      g.beginPath();
      g.arc(cx, cy, q, a0, a0 + A);
      g.stroke();
      g.restore();
    };
    arc(R - 5, 9, "#12060a");
    arc(R - 5, 5, "#ffe7b0", [2.6 * op + 0.4, 3.2 * op]);
    arc(R - 13, 1.6, "#e8b64c");
    arc(r + 5, 1.6, "#e8b64c");
    const fold = (x, y) => {
      const a = Math.atan2(y - cy, x - cx),
        q = Math.hypot(x - cx, y - cy);
      return P(-Math.PI / 2 + (a + Math.PI / 2) * op, q);
    };
    for (const [z, q, s] of [
      [0.08, 0.72, 17],
      [0.92, 0.72, 17],
      [0.17, 0.5, 12],
      [0.83, 0.5, 12],
    ]) {
      const [x, y] = P(a0 + A * z, R * q);
      g.save();
      g.translate(x, y);
      g.rotate(a0 + A * z + Math.PI / 2);
      g.scale(Math.max(0.4, op), 1);
      for (let k = 0; k < 3; k++)
        for (let m = 0; m < 9; m++) {
          const w = (m * TAU) / 9 + k * 0.35,
            rr = s * (1 - k * 0.29);
          g.fillStyle = ["#ffd0c4", "#ff8d86", "#fff0cf"][k];
          g.beginPath();
          g.moveTo(0, 0);
          g.lineTo(Math.cos(w - 0.3) * rr, Math.sin(w - 0.3) * rr);
          g.lineTo(Math.cos(w - 0.1) * rr * 0.86, Math.sin(w - 0.1) * rr * 0.86);
          g.lineTo(Math.cos(w + 0.1) * rr, Math.sin(w + 0.1) * rr);
          g.lineTo(Math.cos(w + 0.3) * rr * 0.88, Math.sin(w + 0.3) * rr * 0.88);
          g.fill();
        }
      g.restore();
    }
    const Q = E.map((e) => {
      const p = fold(e.x, e.y);
      return { x: p[0], y: p[1] };
    });
    g.save();
    g.translate(1.5, 4);
    rope(g, Q, 14, "rgba(50,0,10,.5)");
    g.restore();
    rope(g, Q, 13.5, "#12060a");
    rope(g, Q, 10, "#ffd76a");
    rope(g, Q, 1.5, "#a30d22", [7, 6]);
    g.save();
    g.beginPath();
    g.arc(cx, cy, R, a0, a0 + A);
    g.arc(cx, cy, r, a0 + A, a0, true);
    g.clip();
    for (let i = 0; i < N; i++) {
      const a = a0 + (A * i) / N,
        b = a + A / N;
      g.fillStyle = i % 2 ? "rgba(255,220,190,.10)" : "rgba(40,0,10,.24)";
      g.beginPath();
      g.moveTo(...P(a, r));
      g.lineTo(...P(a, R + 4));
      g.lineTo(...P(b, R + 4));
      g.lineTo(...P(b, r));
      g.fill();
    }
    g.restore();
    g.fillStyle = "#e8b64c";
    g.beginPath();
    g.arc(cx, cy, 6.5, 0, TAU);
    g.fill();
    g.fillStyle = "#5a2a12";
    g.beginPath();
    g.arc(cx, cy, 2.6, 0, TAU);
    g.fill();
    lower(o, "madring");
  },
};
export default theme;
