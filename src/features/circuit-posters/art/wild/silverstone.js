import { TAU, kit } from "../kit";
import { lower } from "../lower/index";

/* Silverstone: a city underground map; the stations are the real corner names. */
const theme = {
  cls: "u-tup",
  title: `<svg viewBox="0 0 360 104" role="img" aria-label="Silverstone"><circle cx="180" cy="52" r="46" fill="none" stroke="#17181f" stroke-width="11"/><circle cx="180" cy="52" r="49.5" fill="none" stroke="#fbfaf5" stroke-width="3.4" stroke-dasharray="2 6.64"/><circle cx="180" cy="52" r="36.5" fill="none" stroke="#dc241f" stroke-width="9"/><rect y="31" width="360" height="42" fill="#10206b"/><text x="180" y="64" text-anchor="middle" font-family="U Tup" font-size="36" textLength="326" fill="#fff">SILVERSTONE</text></svg>`,
  sub: () => "5,891 km, 18 viraj. Mind the gap!",
  flat: 1,
  tilt: 0.98,
  box: [0.2, 0.2, 0.6, 0.37],
  ground: "#fbfaf5",
  ink: "#10206b",
  names: {
    1: "Abbey",
    2: "Farm",
    3: "Village",
    5: "Aintree",
    6: "Brooklands",
    7: "Luffield",
    8: "Woodcote",
    9: "Copse",
    10: "Maggotts",
    12: "Becketts",
    14: "Chapel",
    15: "Stowe",
    16: "Vale",
    18: "Club",
  },
  full(o) {
    const K = kit(o, 360),
      { g, h, E, t, c } = K;
    g.fillStyle = "#fbfaf5";
    g.fillRect(0, 0, 396, h);
    const oct = (pts, w, col, r = 14) => {
      g.lineWidth = w;
      g.strokeStyle = col;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.beginPath();
      g.moveTo(...pts[0]);
      for (let i = 1; i < pts.length - 1; i++) g.arcTo(...pts[i], ...pts[i + 1], r);
      g.lineTo(...pts[pts.length - 1]);
      g.stroke();
    };
    oct(
      [
        [-10, h * 0.47],
        [60, h * 0.47],
        [120, h * 0.565],
        [230, h * 0.565],
        [290, h * 0.5],
        [410, h * 0.5],
      ],
      17,
      "#bfe3f5",
      22,
    );
    oct(
      [
        [-10, 120],
        [90, 120],
        [190, h * 0.36],
        [190, h * 0.6],
      ],
      4.4,
      "#f3a6bd",
    );
    oct(
      [
        [410, 150],
        [330, 150],
        [250, h * 0.37],
        [80, h * 0.37],
        [-10, h * 0.51],
      ],
      4.4,
      "#9b9fa8",
    );
    oct(
      [
        [214, -10],
        [214, 86],
        [300, h * 0.28],
        [300, h * 0.6],
      ],
      4.4,
      "#f7c948",
    );
    oct(
      [
        [-10, h * 0.29],
        [130, h * 0.29],
        [250, h * 0.48],
        [410, h * 0.48],
      ],
      4.4,
      "#7fc8a9",
    );
    /* snap the lap to 45-degree directions, keeping every corner a node */
    const N = c.corners.map((q) => ({ n: q[0], ...K.pj(q[1], q[2]) })),
      pts = [];
    N.forEach((a, i) => {
      const b = N[(i + 1) % N.length],
        dx = b.x - a.x,
        dy = b.y - a.y,
        m = Math.min(Math.abs(dx), Math.abs(dy));
      pts.push([a.x, a.y]);
      if (m > 7 && Math.abs(Math.abs(dx) - Math.abs(dy)) > 7)
        pts.push(Math.abs(dx) > Math.abs(dy) ? [b.x - Math.sign(dx) * m, a.y] : [a.x, b.y - Math.sign(dy) * m]);
    });
    const M = pts.length,
      mid = [(pts[0][0] + pts[M - 1][0]) / 2, (pts[0][1] + pts[M - 1][1]) / 2],
      draw = (w, col) => {
        g.lineWidth = w;
        g.strokeStyle = col;
        g.beginPath();
        g.moveTo(...mid);
        pts.forEach((p, i) => g.arcTo(...p, ...pts[(i + 1) % M], 5));
        g.closePath();
        g.stroke();
      };
    g.lineJoin = "round";
    draw(13, "#fbfaf5");
    draw(8.6, "#dc241f");
    const cx = 198;
    g.font = '400 11.5px "U Tup"';
    const used = [];
    N.forEach((p) => {
      const nm = this.names[p.n];
      g.fillStyle = "#fff";
      g.strokeStyle = "#111";
      g.lineWidth = 2.2;
      if (!nm) {
        return;
      }
      g.beginPath();
      g.arc(p.x, p.y, [9, 15, 6].includes(p.n) ? 6.4 : 4.3, 0, TAU);
      g.fill();
      g.stroke();
      const w = g.measureText(nm).width;
      let best;
      for (const [dx, dy] of [
        [10, 4],
        [-10 - w, 4],
        [-w / 2, -10],
        [-w / 2, 18],
        [9, -7],
        [9, 15],
        [-9 - w, -7],
        [-9 - w, 15],
      ]) {
        const r = [p.x + dx, p.y + dy - 9, w, 11];
        if (r[0] < 6 || r[0] + w > 390 || (r[1] < 100 && r[0] < 150) || (r[1] < r[0] - 396 + 134 && 0)) continue;
        let s = 0;
        for (const q of used)
          s += r[0] < q[0] + q[2] + 3 && q[0] < r[0] + w + 3 && r[1] < q[1] + q[3] + 1 && q[1] < r[1] + 12 ? 60 : 0;
        for (const e of E) if (e.x > r[0] - 3 && e.x < r[0] + w + 3 && e.y > r[1] - 3 && e.y < r[1] + 14) s += 4;
        for (const q of N)
          if (q.x > r[0] - 6 && q.x < r[0] + w + 6 && q.y > r[1] - 6 && q.y < r[1] + 16 && q !== p) s += 12;
        s -= Math.sign(r[0] + w / 2 - cx) === Math.sign(p.x - cx) ? 2 : 0;
        if (!best || s < best[0]) best = [s, r];
      }
      if (best) {
        const r = best[1];
        used.push(r);
        g.lineWidth = 3.6;
        g.strokeStyle = "#fbfaf5";
        g.strokeText(nm, r[0], r[1] + 9);
        g.fillStyle = "#10206b";
        g.fillText(nm, r[0], r[1] + 9);
      }
    });
    /* the train */
    const seg = pts.map((p, i) => {
        const b = pts[(i + 1) % M];
        return Math.hypot(b[0] - p[0], b[1] - p[1]);
      }),
      tot = seg.reduce((a, b) => a + b, 0);
    for (let k = 0; k < 3; k++) {
      let d = (((t * 1.5 + 330 - k * 13) % tot) + tot) % tot,
        i = 0;
      while (d > seg[i]) {
        d -= seg[i];
        i = (i + 1) % M;
      }
      const a = pts[i],
        b = pts[(i + 1) % M],
        f = d / (seg[i] || 1);
      g.save();
      g.translate(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f);
      g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
      g.fillStyle = "#10206b";
      g.beginPath();
      g.roundRect(-6, -5, 12, 10, 2.4);
      g.fill();
      g.fillStyle = "#fff";
      g.fillRect(-3.6, -3, 2.8, 6);
      g.fillRect(1, -3, 2.8, 6);
      g.restore();
    }
    g.fillStyle = "#fbfaf5";
    g.fillRect(0, h * 0.572, 396, h);
    g.fillStyle = "#10206b";
    g.fillRect(0, h * 0.568, 396, 3);
    lower(o, "silverstone");
  },
};
export default theme;
