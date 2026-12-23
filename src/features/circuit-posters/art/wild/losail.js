import { TAU, rnd, even, near } from "../kit";
import { lower } from "../lower/index";

/* Lusail: an atlas of the real sky above the track at the start; the track is the constellation in the middle. */
const theme = {
  cls: "u-atlas",
  title: '<em lang="ar" dir="rtl">لوسيل</em><b>Lusail</b>International Circuit',
  flat: 1,
  tilt: 0.9,
  box: [0.19, 0.2, 0.62, 0.275],
  ground: "#0b1030",
  r1: "#e0b85a",
  ink: "#f4e6bf",
  /* name, right ascension (h), declination (deg), magnitude */
  stars: [
    ["Vega", 18.615, 38.78, 0.03],
    ["Altair", 19.846, 8.87, 0.77],
    ["Deneb", 20.69, 45.28, 1.25],
    ["Aldebaran", 4.599, 16.51, 0.85],
    ["Fomalhaut", 22.961, -29.62, 1.16],
    ["Achernar", 1.629, -57.24, 0.46],
    ["Algol", 3.136, 40.96, 2.1],
    ["Hamal", 2.12, 23.46, 2],
    ["Alpheratz", 0.14, 29.09, 2.06],
    ["Mirfak", 3.405, 49.86, 1.8],
    ["Enif", 21.736, 9.88, 2.4],
    ["Markab", 23.079, 15.21, 2.5],
    ["Scheat", 23.063, 28.08, 2.4],
    ["", 0.2206, 15.18, 2.8],
    ["Diphda", 0.7265, -17.99, 2],
    ["Menkar", 3.038, 4.09, 2.5],
    ["Mirach", 1.162, 35.62, 2.05],
    ["Almach", 2.065, 42.33, 2.1],
    ["Schedar", 0.675, 56.54, 2.2],
    ["", 0.153, 59.15, 2.3],
    ["", 0.945, 60.72, 2.4],
    ["", 1.43, 60.24, 2.7],
    ["", 1.907, 63.67, 3.4],
    ["Capella", 5.278, 46, 0.08],
    ["Elnath", 5.438, 28.61, 1.65],
    ["Rigel", 5.242, -8.2, 0.13],
    ["Betelgeuse", 5.919, 7.41, 0.5],
    ["Bellatrix", 5.419, 6.35, 1.64],
    ["", 5.679, -1.94, 1.7],
    ["", 5.604, -1.2, 1.7],
    ["", 5.533, -0.3, 2.2],
    ["Saiph", 5.796, -9.67, 2.1],
    ["", 0.438, -42.3, 2.4],
    ["Sadr", 20.37, 40.26, 2.2],
    ["Alderamin", 21.31, 62.59, 2.5],
    ["", 2.53, 89.26, 2],
    ["", 21.784, -16.13, 2.9],
    ["Sadalsuud", 21.526, -5.57, 2.9],
    ["Nunki", 18.921, -26.3, 2.05],
    ["Alnair", 22.137, -46.96, 1.7],
    ["", 20.427, -56.74, 1.9],
  ],
  full(o) {
    const { g, W, H, P, t, c } = o,
      u = W / 396,
      cx = W / 2,
      cy = H * 0.338,
      R = W * 0.42,
      rad = Math.PI / 180;
    g.fillStyle = "#0b1030";
    g.fillRect(0, 0, W, H);
    const G = g.createRadialGradient(cx, cy, 0, cx, cy, R * 1.3);
    G.addColorStop(0, "#34479c");
    G.addColorStop(0.7, "#1a2560");
    G.addColorStop(1, "#0b1030");
    g.fillStyle = G;
    g.fillRect(0, 0, W, H);
    const J = (new Date(c.at) - Date.UTC(2000, 0, 1, 12)) / 864e5 + t / 360,
      ls = (280.46062 + 360.98564737 * J + c.lng) % 360,
      pr = (ra, de) => {
        const h = (ls - ra * 15) * rad,
          D = de * rad,
          F = c.lat * rad,
          al = Math.asin(Math.sin(F) * Math.sin(D) + Math.cos(F) * Math.cos(D) * Math.cos(h)),
          x = -Math.cos(D) * Math.sin(h),
          y = Math.sin(D) * Math.cos(F) - Math.cos(D) * Math.cos(h) * Math.sin(F),
          l = Math.hypot(x, y) || 1,
          r = R * Math.tan((Math.PI / 2 - al) / 2);
        return al > 0 && [cx - (x / l) * r, cy - (y / l) * r, al / rad];
      };
    g.strokeStyle = "rgba(224,184,90,.3)";
    g.lineWidth = 0.8 * u;
    for (const al of [30, 60]) {
      g.beginPath();
      g.arc(cx, cy, R * Math.tan(((90 - al) / 2) * rad), 0, TAU);
      g.stroke();
    }
    g.save();
    g.beginPath();
    g.arc(cx, cy, R, 0, TAU);
    g.clip();
    for (let h = 0; h < 24; h += 2) {
      g.beginPath();
      let on = 0;
      for (let d = -60; d <= 86; d += 4) {
        const p = pr(h, d);
        if (!p) {
          on = 0;
          continue;
        }
        on ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]);
        on = 1;
      }
      g.strokeStyle = "rgba(150,170,240,.17)";
      g.stroke();
    }
    for (let i = 0; i < 170; i++) {
      const p = pr(rnd(i, 1) * 24, Math.asin(rnd(i, 2) * 1.9 - 0.92) / rad);
      if (p) {
        g.fillStyle = `rgba(244,238,215,${0.2 + 0.4 * rnd(i, 3)})`;
        g.beginPath();
        g.arc(p[0], p[1], (0.5 + 0.6 * rnd(i, 4)) * u, 0, TAU);
        g.fill();
      }
    }
    g.restore();
    const E = even(P, 360),
      sp = (x, y, r, col) => {
        g.fillStyle = col;
        g.beginPath();
        for (let i = 0; i < 16; i++) {
          const a = (i * TAU) / 16 - Math.PI / 2,
            q = i % 2 ? r * 0.42 : i % 4 ? r * 0.72 : r * 1.25;
          g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
        }
        g.fill();
      };
    g.font = `500 ${8.6 * u}px "DM Sans"`;
    g.textAlign = "center";
    for (const [n, ra, de, mg] of this.stars) {
      const p = pr(ra, de);
      if (!p) continue;
      const r = (5.8 - mg * 1.25) * u;
      sp(p[0], p[1], Math.max(1.6 * u, r), "#fff8e0");
      if (n && p[2] > 7 && near(E, p[0], p[1] + 10 * u)[0] > 13 * u) {
        g.fillStyle = "rgba(214,222,255,.92)";
        g.fillText(n, p[0], p[1] + r + 10 * u);
      }
    }
    /* ring with degree ticks */
    g.strokeStyle = "#e0b85a";
    g.lineWidth = 1.6 * u;
    for (const k of [1, 1.055]) {
      g.beginPath();
      g.arc(cx, cy, R * k, 0, TAU);
      g.stroke();
    }
    g.lineWidth = 1 * u;
    for (let i = 0; i < 72; i++) {
      const a = (i * TAU) / 72,
        k = i % 6 ? 1.03 : 1.055;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      g.lineTo(cx + Math.cos(a) * R * k, cy + Math.sin(a) * R * k);
      g.stroke();
    }
    /* the constellation: turning points become stars, lettered by how sharp they are */
    const n = E.length,
      cv = E.map((e, i) => {
        const a = E[(i + n - 7) % n],
          b = E[(i + 7) % n];
        return Math.abs(a.tx * b.ty - a.ty * b.tx) + (a.tx * b.tx + a.ty * b.ty < 0 ? 1 : 0);
      }),
      pk = [];
    cv.map((v, i) => [v, i])
      .sort((a, b) => b[0] - a[0])
      .forEach(([v, i]) => {
        if (v > 0.32 && pk.every((p) => Math.min(Math.abs(p - i), n - Math.abs(p - i)) > 9)) pk.push(i);
      });
    g.strokeStyle = "rgba(224,184,90,.38)";
    g.lineWidth = 7 * u;
    g.lineJoin = "round";
    g.beginPath();
    E.forEach((e, i) => (i ? g.lineTo(e.x, e.y) : g.moveTo(e.x, e.y)));
    g.closePath();
    g.stroke();
    g.strokeStyle = "#ffd978";
    g.lineWidth = 1.8 * u;
    g.beginPath();
    E.forEach((e, i) => (i ? g.lineTo(e.x, e.y) : g.moveTo(e.x, e.y)));
    g.closePath();
    g.stroke();
    pk.forEach((i, k) => {
      const e = E[i],
        r = Math.max(4, 9 - k * 0.45) * u;
      g.save();
      g.shadowColor = "#ffd978";
      g.shadowBlur = 10 * u;
      sp(e.x, e.y, r, "#fff1c0");
      g.restore();
      if (k < 8) {
        const dx = e.x - cx,
          dy = e.y - cy,
          l = Math.hypot(dx, dy) || 1;
        g.fillStyle = "#ffd978";
        g.font = `italic 700 ${11 * u}px "Newsreader",Georgia,serif`;
        g.fillText("αβγδεζηθ"[k], e.x + (dx / l) * 14 * u, e.y + (dy / l) * 13 * u + 4 * u);
      }
    });
    lower(o, "losail");
  },
};
export default theme;
