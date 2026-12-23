import { css, sunAt } from "./engine";
import FIG from "./plain-figures.json";
/* Cultural themes. Same skeleton as the base poster; the rings around the track turn into an object from the place. */
const fig = (g, n, x, y, w, fill, rot = 0) => {
  const f = FIG[n],
    k = w / f.s;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(k, f.y ? -k : k);
  g.translate(-f.s / 2, f.y ? -f.s * 0.38 : -f.s / 2);
  g.fillStyle = fill;
  for (const [d, e] of f.p) g.fill(new Path2D(d), e ? "evenodd" : "nonzero");
  g.restore();
};
const suit = (n, col) =>
  `<svg viewBox="0 0 32 32" aria-hidden="true">${FIG[n].p.map((p) => `<path d="${p[0]}" fill="${col}"${p[1] ? ' fill-rule="evenodd"' : ""}/>`).join("")}</svg>`;
const rand = (s) => {
  const x = Math.sin(s * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
const ring = (o, w, col, dash, cap) => {
  const g = o.g;
  o.foot();
  g.save();
  g.lineWidth = w;
  g.strokeStyle = col;
  if (cap) g.lineCap = cap;
  if (dash) {
    g.setLineDash(dash);
  }
  g.stroke();
  g.restore();
};
/* Evenly spaced points on the track's convex hull, pushed out by d. */
const wreath = (P, d, gap) => {
  const q = P.map((p) => [p.x, p.g]).sort((a, b) => a[0] - b[0] || a[1] - b[1]),
    cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]),
    half = (v) => {
      const h = [];
      for (const p of v) {
        while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop();
        h.push(p);
      }
      h.pop();
      return h;
    },
    h = [...half(q), ...half([...q].reverse())],
    E = [];
  h.forEach((p, i) => {
    const b = h[(i + 1) % h.length],
      l = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1,
      n = [(b[1] - p[1]) / l, -(b[0] - p[0]) / l],
      z = h[(i + 2) % h.length],
      m = Math.hypot(z[0] - b[0], z[1] - b[1]) || 1,
      a0 = Math.atan2(n[1], n[0]);
    let da = Math.atan2(-(z[0] - b[0]) / m, (z[1] - b[1]) / m) - a0;
    while (da < -1e-9) da += 2 * Math.PI;
    for (let t = 0; t < l; t += 1)
      E.push([p[0] + ((b[0] - p[0]) * t) / l + n[0] * d, p[1] + ((b[1] - p[1]) * t) / l + n[1] * d]);
    for (let t = 0; t < da * d; t += 1) E.push([b[0] + Math.cos(a0 + t / d) * d, b[1] + Math.sin(a0 + t / d) * d]);
  });
  const n = Math.max(3, Math.round(E.length / gap));
  return Array.from({ length: n }, (_, i) => E[Math.floor((i * E.length) / n)]);
};
const ZOD = ["rat", "ox", "tiger", "rabbit", "dragon", "snake", "horse", "ewe", "monkey", "rooster", "dog", "pig"];
const box = (o) => {
  const r = o.a.getBoundingClientRect(),
    k = o.W / r.width,
    b = o.a.querySelector("h2").getBoundingClientRect();
  return { x: (b.x - r.x) * k, y: (b.y - r.y) * k, w: b.width * k, h: b.height * k };
};
export const PLAIN = {
  shanghai: {
    cls: "t-cin",
    title: "<b>Shanghai</b>International Circuit",
    box: [0.2, 0.225, 0.6, 0.2],
    /* The twelve-animal calendar lies on the ground around the track; the race year's animal is at the front. */
    rings({ g, W, H }) {
      const cx = W / 2,
        cy = H * 0.345,
        rx = W * 0.43,
        ry = rx * 0.55,
        el = (k, f, st, lw) => {
          g.beginPath();
          g.ellipse(cx, cy, rx * k, ry * k, 0, 0, 7);
          if (f) {
            g.fillStyle = f;
            g.fill();
          }
          if (st) {
            g.strokeStyle = st;
            g.lineWidth = lw;
            g.stroke();
          }
        };
      el(1.13, "#b80f1a", "#ffde00", 2.5);
      el(1.17, null, "rgba(255,222,0,.45)", 1);
      el(0.8, "#ee1c25", "#ffde00", 2);
    },
    over({ g, W, H, c }) {
      const cx = W / 2,
        cy = H * 0.345,
        rx = W * 0.43,
        ry = rx * 0.55,
        y0 = (new Date(c.at).getUTCFullYear() - 4) % 12;
      for (let i = 0; i < 12; i++) {
        const t = Math.PI / 2 + (i * Math.PI) / 6,
          x = cx + rx * 0.965 * Math.cos(t),
          y = cy + ry * 0.965 * Math.sin(t);
        if (!i) continue;
        fig(g, ZOD[(y0 + i) % 12], x, y, W * (0.072 + 0.014 * Math.sin(t)), "#ffde00");
      }
      const y = cy + ry * 0.965;
      g.fillStyle = "#ffde00";
      g.strokeStyle = "#b80f1a";
      g.lineWidth = 3;
      g.beginPath();
      g.arc(cx, y, W * 0.082, 0, 7);
      g.fill();
      g.stroke();
      fig(g, ZOD[y0], cx, y, W * 0.112, "#b80f1a");
      fig(g, "shang", W * 0.865, H * 0.585, W * 0.16, "#ffde00");
      fig(g, "hai", W * 0.865, H * 0.675, W * 0.16, "#ffde00");
    },
  },
  suzuka: {
    cls: "t-japonya",
    title: "<b>Suzuka</b>Circuit",
    box: [0.12, 0.235, 0.72, 0.27],
    /* Raked gravel of a zen garden: thin lines that follow the track. */
    rings(o) {
      const { W } = o;
      for (let i = 11; i > 0; i--) {
        ring(o, W * 0.058 * i + 3, css([188, 0, 45], 0.62 - 0.045 * i));
        ring(o, W * 0.058 * i, o.ground);
      }
    },
    over({ g, W, H, yaw }) {
      const bl = (x, y, r, rot, col) => {
        for (let i = 0; i < 5; i++) {
          g.save();
          g.translate(x, y);
          g.rotate(rot + i * Math.PI * 0.4);
          g.fillStyle = col;
          g.beginPath();
          g.moveTo(0, 0);
          g.bezierCurveTo(r * 0.75, -r * 0.35, r * 0.62, -r * 1.05, r * 0.16, -r);
          g.lineTo(0, -r * 0.82);
          g.lineTo(-r * 0.16, -r);
          g.bezierCurveTo(-r * 0.62, -r * 1.05, -r * 0.75, -r * 0.35, 0, 0);
          g.fill();
          g.restore();
        }
        g.fillStyle = "#bc002d";
        g.beginPath();
        g.arc(x, y, r * 0.17, 0, 7);
        g.fill();
      };
      g.strokeStyle = "#4a2a2c";
      g.lineCap = "round";
      for (const [w, p] of [
        [7, [1.02, 0.262, 0.93, 0.225, 0.85, 0.262, 0.72, 0.236]],
        [4, [0.86, 0.25, 0.8, 0.225, 0.76, 0.2, 0.7, 0.196]],
        [3, [0.93, 0.245, 0.9, 0.285, 0.86, 0.3, 0.83, 0.318]],
      ]) {
        g.lineWidth = (w * W) / 400;
        g.beginPath();
        g.moveTo(p[0] * W, p[1] * H);
        g.bezierCurveTo(p[2] * W, p[3] * H, p[4] * W, p[5] * H, p[6] * W, p[7] * H);
        g.stroke();
      }
      [
        [0.95, 0.232, 0.05],
        [0.88, 0.262, 0.043],
        [0.8, 0.238, 0.05],
        [0.72, 0.232, 0.042],
        [0.7, 0.195, 0.04],
        [0.775, 0.203, 0.034],
        [0.83, 0.318, 0.04],
        [0.895, 0.297, 0.032],
        [0.985, 0.285, 0.042],
      ].forEach(([x, y, r], i) => bl(x * W, y * H, r * W, i * 0.7, i % 3 ? "#f7a8bd" : "#fbc9d5"));
      for (let i = 0; i < 16; i++) {
        const f = (rand(i + 3) + ((yaw || 0) / 360) * (0.6 + rand(i))) % 1,
          x = (rand(i + 40) * 0.9 + 0.03) * W + Math.sin(f * 9 + i) * 8,
          y = H * (0.2 + f * 0.4);
        g.save();
        g.translate(x, y);
        g.rotate(i + f * 7);
        g.fillStyle = css([240, 140, 165], 0.9);
        g.beginPath();
        g.ellipse(0, 0, (5.5 * W) / 400, (3.2 * W) / 400, 0, 0, 7);
        g.fill();
        g.restore();
      }
      g.fillStyle = "#bc002d";
      g.fillRect(W * 0.79, H * 0.54, W * 0.165, H * 0.2);
      fig(g, "suzu", W * 0.8725, H * 0.593, W * 0.14, "#f7f4ee");
      fig(g, "ka", W * 0.8725, H * 0.688, W * 0.14, "#f7f4ee");
    },
  },
  monza: {
    cls: "t-monza",
    title: "Autodromo Nazionale di<b>Monza</b>",
    ground: "#00572c",
    box: [0.2, 0.2, 0.74, 0.3],
    /* Slipstream: speed lines leave the track and fly the tricolour. */
    rings({ g, W, H, P, yaw }) {
      const ys = P.map((p) => p.g),
        a = Math.min(...ys) - H * 0.045,
        b = Math.max(...ys) + H * 0.045,
        n = 30,
        h = (b - a) / n;
      for (let i = 0; i < n; i++) {
        const y = a + h * (i + 0.5),
          near = P.filter((p) => Math.abs(p.g - y) < h * 2.2),
          x1 =
            (near.length > 2 ? Math.max(...near.map((p) => p.x)) : W * (0.62 + 0.25 * rand(i))) -
            W * 0.02 * rand(i + 9),
          col = i < n / 3 ? [64, 224, 130] : i < (n * 2) / 3 ? [255, 255, 255] : [240, 36, 48];
        const x0 = -W * 0.1 + W * 0.32 * rand(i + 20 + Math.floor((yaw || 0) / 9)),
          q = g.createLinearGradient(x0, 0, x1, 0);
        q.addColorStop(0, css(col, 0));
        q.addColorStop(0.35, css(col, 0.75));
        q.addColorStop(1, css(col, 0.95));
        g.strokeStyle = q;
        g.lineCap = "round";
        g.lineWidth = h * (0.5 + 0.45 * rand(i + 50));
        g.beginPath();
        g.moveTo(x0, y);
        g.lineTo(x1, y);
        g.stroke();
      }
    },
  },
  vegas: {
    cls: "t-vegas",
    title: "<b>Las Vegas</b>Strip Street Circuit",
    ground: "#170a35",
    box: [0.13, 0.2, 0.74, 0.25],
    edge: "#ffffff",
    suit: [suit("spade-suit", "#17101f"), suit("heart-suit", "#d3123f"), suit("diamond-suit", "#d3123f")],
    /* Neon tubes bent around the track. */
    rings(o) {
      const { g, s } = o;
      [
        [4.9, "#7a3bff"],
        [3.7, "#22d9ff"],
        [2.5, "#ff2e88"],
        [1.3, "#ffc93c"],
      ].forEach(([k, col]) => {
        g.save();
        g.shadowColor = col;
        g.shadowBlur = 26;
        ring(o, s * k + 5, col);
        g.restore();
        ring(o, s * k - 1, o.ground);
        g.save();
        g.globalAlpha = 0.16;
        ring(o, s * k - 1, col);
        g.restore();
      });
    },
    /* Marquee bulbs around the sign; they chase while the card is hovered. */
    over(o) {
      const { g, yaw } = o,
        b = box(o),
        x = b.x - 4,
        y = b.y - 6,
        w = b.w + 8,
        h = b.h + 20,
        r = 16;
      g.save();
      g.beginPath();
      g.roundRect(x, y, w, h, r);
      g.fillStyle = "rgba(23,10,53,.82)";
      g.fill();
      g.strokeStyle = "#ff2e88";
      g.lineWidth = 11;
      g.stroke();
      const L = 2 * (w + h) - 8 * r + 2 * Math.PI * r,
        n = Math.round(L / 15),
        at = (d) => {
          const sg = [
            [w - 2 * r, x + r, y, 1, 0],
            [(Math.PI / 2) * r, x + w - r, y + r, -Math.PI / 2],
            [h - 2 * r, x + w, y + r, 0, 1],
            [(Math.PI / 2) * r, x + w - r, y + h - r, 0],
            [w - 2 * r, x + w - r, y + h, -1, 0],
            [(Math.PI / 2) * r, x + r, y + h - r, Math.PI / 2],
            [h - 2 * r, x, y + h - r, 0, -1],
            [(Math.PI / 2) * r, x + r, y + r, Math.PI],
          ];
          for (const q of sg) {
            if (d <= q[0])
              return q.length === 5
                ? [q[1] + q[3] * d, q[2] + q[4] * d]
                : [q[1] + r * Math.cos(q[3] + d / r), q[2] + r * Math.sin(q[3] + d / r)];
            d -= q[0];
          }
          return [x + r, y];
        };
      for (let i = 0; i < n; i++) {
        const [bx, by] = at((i / n) * L),
          on = (i + Math.floor((yaw || 0) / 6)) % 3;
        g.shadowColor = "#ffd257";
        g.shadowBlur = on ? 9 : 0;
        g.fillStyle = on ? "#fff3c4" : "#b98a2c";
        g.beginPath();
        g.arc(bx, by, 3.1, 0, 7);
        g.fill();
      }
      g.restore();
    },
  },
  rodriguez: {
    cls: "t-meksika",
    title: "Autódromo<b>Hermanos Rodríguez</b>",
    box: [0.18, 0.255, 0.64, 0.16],
    /* Marigolds, the flower of the Day of the Dead (the race falls on 1 November). */
    rings(o) {
      const { g, s } = o;
      ring(o, s * 2.9, "#0b4a31");
      ring(o, s * 1.1, "#083a26");
      wreath(o.P, s * 1.12, s * 0.8).forEach(([x, y], i) => {
        const r = s * 0.5 * (i % 3 ? 1 : 1.14),
          t = i % 2 ? ["#d9560b", "#f58a14", "#ffb52b"] : ["#e88b0a", "#ffb81f", "#ffd85a"];
        t.forEach((col, k) => {
          const q = r * (1 - 0.3 * k),
            n = 9 - k;
          g.fillStyle = col;
          g.beginPath();
          for (let v = 0; v < n; v++) {
            const a = (v * 2 * Math.PI) / n + k * 0.4 + i;
            g.moveTo(x + Math.cos(a) * q * 0.72 + q * 0.36, y + Math.sin(a) * q * 0.72);
            g.arc(x + Math.cos(a) * q * 0.72, y + Math.sin(a) * q * 0.72, q * 0.36, 0, 7);
          }
          g.fill();
          g.beginPath();
          g.arc(x, y, q * 0.75, 0, 7);
          g.fill();
        });
        g.fillStyle = "#b8480a";
        g.beginPath();
        g.arc(x, y, r * 0.13, 0, 7);
        g.fill();
      });
    },
    over({ g, W, H, yaw }) {
      const cols = ["#e5268b", "#7a3fb5", "#19a7b8", "#e5268b", "#7a3fb5"],
        n = 5,
        w = W * 0.178,
        yy = (t) => H * (0.168 + 0.03 * 4 * t * (1 - t));
      g.strokeStyle = "#fff";
      g.lineWidth = 1.6;
      g.beginPath();
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        i ? g.lineTo(t * W, yy(t)) : g.moveTo(0, yy(0));
      }
      g.stroke();
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n,
          x = t * W,
          y = yy(t),
          h = w * 0.86;
        g.save();
        g.translate(x, y);
        g.rotate(Math.sin((yaw || 0) / 28 + i) * 0.05 * (yaw ? 1 : 0) + (t - 0.5) * -0.06);
        g.scale(w, h);
        const p = new Path2D();
        p.moveTo(-0.5, 0);
        p.lineTo(0.5, 0);
        p.lineTo(0.5, 0.9);
        for (let j = 0; j < 5; j++) p.arc(0.4 - j * 0.2, 0.9, 0.1, 0, Math.PI);
        p.closePath();
        const dot = (a, b, r) => {
            p.moveTo(a + r, b);
            p.ellipse(a, b, r, r * 1.16, 0, 0, 7);
          },
          dia = (a, b, r) => {
            p.moveTo(a, b - r);
            p.lineTo(a + r, b);
            p.lineTo(a, b + r);
            p.lineTo(a - r, b);
            p.closePath();
          };
        for (let j = 0; j < 5; j++) dot(0.4 - j * 0.2, 0.9, 0.035);
        for (const q of [-0.4, 0.4]) for (let j = 0; j < 4; j++) dia(q, 0.14 + j * 0.19, 0.05);
        if (i % 2) {
          for (let j = 0; j < 8; j++)
            dot(0.2 * Math.cos((j * Math.PI) / 4), 0.46 + 0.235 * Math.sin((j * Math.PI) / 4), 0.06);
          dot(0, 0.46, 0.085);
        }
        g.fillStyle = cols[i];
        g.fill(p, "evenodd");
        g.restore();
        if (i % 2 === 0) {
          g.save();
          g.translate(x, y + h * 0.48);
          g.rotate((t - 0.5) * -0.06);
          fig(g, "skull", 0, 0, w * 0.6, "#fff");
          g.restore();
        }
      }
    },
  },
  monaco: {
    cls: "t-monako",
    title: "Circuit de<b>Monaco</b>",
    box: [0.18, 0.19, 0.64, 0.22],
    /* A roulette wheel's pockets follow the track. */
    rings(o) {
      const { g, s, P } = o,
        area = (d, col) => {
          g.fillStyle = col;
          g.beginPath();
          wreath(P, d, 2).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.closePath();
          g.fill();
        };
      area(s * 2.12, "#d9a441");
      const E = wreath(P, s * 1.72, 1),
        n = 36,
        L = E.length;
      g.save();
      g.lineCap = "butt";
      g.lineWidth = s * 0.68;
      for (let i = 0; i < n; i++) {
        g.strokeStyle = i % 2 ? "#ce1126" : "#1a1013";
        g.beginPath();
        for (let q = Math.floor((i * L) / n); q <= Math.floor(((i + 1) * L) / n); q++) {
          const e = E[q % L];
          q === Math.floor((i * L) / n) ? g.moveTo(...e) : g.lineTo(...e);
        }
        g.stroke();
      }
      g.restore();
      area(s * 1.4, "#d9a441");
      area(s * 1.33, "#0f6b45");
      ring(o, s * 1.2, "#d9a441");
      ring(o, s * 1.08, "#0c5536");
    },
    /* Riviera sunburst in the manner of 1930s travel posters. */
    over({ g, W, H, c }) {
      const p = sunAt(c, W, H);
      g.save();
      const m = g.createRadialGradient(p.x, p.y, p.r * 1.4, p.x, p.y, W * 0.5);
      m.addColorStop(0, "rgba(255,214,120,.85)");
      m.addColorStop(1, "rgba(255,214,120,0)");
      g.fillStyle = m;
      for (let i = 0; i < 18; i++) {
        const t = (i * Math.PI) / 9;
        g.beginPath();
        g.moveTo(p.x + Math.cos(t) * p.r * 1.4, p.y + Math.sin(t) * p.r * 1.4);
        g.arc(p.x, p.y, W * 0.5, t, t + Math.PI / 18);
        g.closePath();
        g.fill();
      }
      g.restore();
    },
  },
};
