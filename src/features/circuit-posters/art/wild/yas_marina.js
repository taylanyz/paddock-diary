import { mix, css, stars } from "../engine";
import { TAU, rnd, kit, rope, lin, rad } from "../kit";
import { lower } from "../lower/index";

/* Abu Dhabi: the season's last night. Fireworks write the lap above the marina. */
const theme = {
  cls: "u-final",
  title: "<b>Abu Dhabi</b>Yas Marina, sezon finali",
  flat: 1,
  fit: 1,
  tilt: 1,
  box: [0.11, 0.185, 0.78, 0.215],
  ground: "#07091c",
  ink: "#f3d487",
  full(o) {
    const K = kit(o, 420),
      { g, h, E, t } = K,
      sea = h * 0.445,
      B = h * 0.528;
    g.fillStyle = lin(g, 0, 0, 0, sea, [
      [0, "#05071c"],
      [0.5, "#1c1149"],
      [0.85, "#7a2a63"],
      [1, "#f0794a"],
    ]);
    g.fillRect(0, 0, 396, sea + 1);
    stars(g, 396, h * 0.3, K.c, 50, "#fff");
    const burst = (x, y, R, c, s, z) => {
      const e = 1 - (1 - z) ** 3,
        a = z > 0.6 ? 1 - (z - 0.6) / 0.4 : 1;
      for (let i = 0; i < 26; i++) {
        const w = (i * TAU) / 26 + rnd(i, s) * 0.12,
          r = R * e * (0.72 + 0.3 * rnd(i, s + 1)),
          gx = Math.cos(w),
          gy = Math.sin(w);
        g.strokeStyle = c;
        g.globalAlpha = a * 0.85;
        g.lineWidth = 1.3;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(x + gx * r * 0.38, y + gy * r * 0.38);
        g.lineTo(x + gx * r, y + gy * r + z * z * 7);
        g.stroke();
        g.globalAlpha = a;
        g.fillStyle = "#fff";
        g.beginPath();
        g.arc(x + gx * r, y + gy * r + z * z * 7, 1.5, 0, TAU);
        g.fill();
      }
      g.globalAlpha = 1;
    };
    [
      [52, h * 0.25, 44, "#ff5fa2"],
      [356, h * 0.255, 46, "#5ee7ff"],
      [212, 58, 38, "#ffd75a"],
      [40, h * 0.39, 28, "#7dffb0"],
      [366, h * 0.375, 30, "#ff8a4a"],
    ].forEach(([x, y, R, c], i) => burst(x, y, R, c, i + 3, t ? (t / 72 + i * 0.23 + 0.55) % 1 : 0.55));
    /* the lap, burning gold */
    rope(g, E, 30, "rgba(255,170,60,.13)");
    rope(g, E, 17, "rgba(255,170,60,.3)");
    for (let i = 0; i < 420; i += 2) {
      const e = E[i],
        s = rnd(i, 1) > 0.5 ? 1 : -1,
        l = 6 + 13 * rnd(i, 2) * (1 + 0.4 * Math.sin(t / 3 + i)),
        a = (rnd(i, 3) - 0.5) * 1.4,
        nx = -e.ty * s * Math.cos(a) + e.tx * Math.sin(a),
        ny = e.tx * s * Math.cos(a) + e.ty * Math.sin(a);
      g.strokeStyle = i % 3 ? "rgba(255,205,100,.75)" : "rgba(255,245,205,.85)";
      g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(e.x, e.y);
      g.lineTo(e.x + nx * l, e.y + ny * l + 2);
      g.stroke();
    }
    rope(g, E, 7.5, "#ffc24a");
    rope(g, E, 3.6, "#fffbe6");
    if (t) {
      const e = E[Math.floor(t * 2.4) % 420];
      g.fillStyle = rad(g, e.x, e.y, 1, 24, [
        [0, "#fff"],
        [0.3, "rgba(255,235,160,.9)"],
        [1, "rgba(255,190,80,0)"],
      ]);
      g.fillRect(e.x - 24, e.y - 24, 48, 48);
    }
    /* hotel under its glass shell */
    const sh = (x) => {
      const z = (x - 96) / 246;
      return z < 0 || z > 1 ? 0 : Math.sin(z * Math.PI) ** 0.5 * (29 + 9 * Math.sin(z * 7.2 + 0.4));
    };
    g.fillStyle = "#160d33";
    g.beginPath();
    g.moveTo(96, sea);
    for (let x = 96; x <= 342; x += 3) g.lineTo(x, sea - sh(x));
    g.lineTo(342, sea);
    g.fill();
    g.save();
    g.clip();
    for (let r = 0; r < 9; r++)
      for (let i = 0; i < 34; i++) {
        const x = 94 + i * 7.6 + (r % 2) * 3.8,
          y = sea - 2 - r * 5,
          v = 0.5 + 0.5 * Math.sin(i * 0.34 + r * 0.5 + t / 9);
        g.fillStyle = css(mix([120, 60, 255], [60, 225, 255], v), 0.95);
        g.beginPath();
        g.moveTo(x, y - 2.7);
        g.lineTo(x + 3.4, y);
        g.lineTo(x, y + 2.7);
        g.lineTo(x - 3.4, y);
        g.fill();
      }
    g.restore();
    const palm = (x, s) => {
      g.strokeStyle = g.fillStyle = "#0b0820";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x, sea + 2);
      g.quadraticCurveTo(x + 2, sea - s * 0.5, x + 1, sea - s);
      g.stroke();
      for (let k = 0; k < 7; k++) {
        const a = -Math.PI * 1.08 + (k * Math.PI * 1.16) / 6;
        g.beginPath();
        g.moveTo(x + 1, sea - s);
        g.quadraticCurveTo(
          x + Math.cos(a) * 9,
          sea - s + Math.sin(a) * 11,
          x + Math.cos(a) * 16,
          sea - s + Math.sin(a) * 8 + 6,
        );
        g.quadraticCurveTo(x + Math.cos(a) * 8, sea - s + Math.sin(a) * 7, x + 1, sea - s);
        g.fill();
      }
    };
    palm(26, 36);
    palm(48, 28);
    palm(72, 34);
    palm(362, 34);
    palm(384, 28);
    /* marina */
    g.fillStyle = lin(g, 0, sea, 0, B, [
      [0, "#5a2560"],
      [0.4, "#1b1546"],
      [1, "#080a22"],
    ]);
    g.fillRect(0, sea, 396, B - sea);
    for (let i = 0; i < 90; i++) {
      const e = E[Math.floor(rnd(i, 1) * 420)];
      g.fillStyle = i % 4 ? "rgba(255,205,110,.42)" : "rgba(110,225,255,.4)";
      g.fillRect(e.x - 9 + Math.sin(t / 9 + i) * 3, sea + 3 + rnd(i, 2) * (B - sea - 5), 8 + 16 * rnd(i, 3), 1.2);
    }
    const yacht = (x, y, s, f) => {
      g.save();
      g.translate(x, y + Math.sin(t / 13 + x) * 0.8);
      g.scale(s * f, s);
      g.fillStyle = "rgba(255,255,255,.13)";
      g.fillRect(-60, 3, 112, 4);
      g.fillStyle = "#fbfaf6";
      g.fill(new Path2D("M-62-13L66-16C58-6 50 0 42 3H-54Z"));
      g.fillStyle = "#c9a24e";
      g.fillRect(-58, -8.4, 112, 1.4);
      g.fillStyle = "#fbfaf6";
      g.fill(new Path2D("M-50-14L-46-24H24L38-14.6Z"));
      g.fill(new Path2D("M-38-24L-34-33H6L18-24Z"));
      g.fill(new Path2D("M-26-33L-23-39H-6L0-33Z"));
      g.fillStyle = "#1b2340";
      g.fill(new Path2D("M-44-16L-42-21.4H22L30-16Z"));
      g.fill(new Path2D("M-33-26L-31-31H4L10.5-26Z"));
      g.fillStyle = "#ffd98a";
      for (let k = 0; k < 8; k++) g.fillRect(-40 + k * 8.4, -20, 5, 2.8);
      for (let k = 0; k < 4; k++) g.fillRect(-29 + k * 8.6, -30, 5, 2.6);
      g.strokeStyle = "#fbfaf6";
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(-15, -39);
      g.lineTo(-18, -50);
      g.moveTo(-22, -45);
      g.lineTo(-12, -45);
      g.stroke();
      g.restore();
    };
    yacht(318, sea + 16, 0.6, -1);
    yacht(196, sea + 18, 0.62, 1);
    yacht(78, sea + 36, 1.02, 1);
    yacht(300, sea + 42, 1.12, -1);
    /* the flag falls on the season */
    const s = 9.9;
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < 40; i++) {
        g.fillStyle = (i + r) % 2 ? "#f7f3e6" : "#0a0a12";
        g.fillRect(i * s, B + r * s, s + 0.3, s + 0.3);
      }
    g.fillStyle = lin(g, 0, B + 2 * s, 0, h, [
      [0, "#07091c"],
      [1, "#151033"],
    ]);
    g.fillRect(0, B + 2 * s, 396, h);
    for (let i = 0; i < 34; i++) {
      const y = B + 24 + ((rnd(i, 1) * (h - B) + t * 0.8) % (h - B)),
        x = rnd(i, 2) * 396 + Math.sin(t / 14 + i) * 6;
      g.save();
      g.translate(x, y);
      g.rotate(i + t / 14);
      g.globalAlpha = 0.5;
      g.fillStyle = i % 2 ? "#e8b64c" : "#fff3cf";
      g.fillRect(-2.6, -1.2, 5.2, 2.4);
      g.restore();
    }
    g.fillStyle = "#e8b64c";
    g.font = '700 34px "U Kufi"';
    g.textAlign = "right";
    g.fillText("أبوظبي", 378, h * 0.755);
    lower(o, "yas_marina");
  },
};
export default theme;
