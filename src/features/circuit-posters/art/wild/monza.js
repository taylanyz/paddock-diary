import { rgb, css } from "../engine";
import { TAU, rnd, near, pick, kit, paint, rope, lin } from "../kit";
import { lower } from "../lower/index";

/* Monza: the tifosi pour onto the track; the lap is a river of people in red. */
const theme = {
  cls: "u-tifosi",
  title: "<b>Monza</b>Autodromo Nazionale",
  flat: 1,
  fit: 1,
  tilt: 1,
  box: [0.08, 0.245, 0.84, 0.225],
  ground: "#c4101f",
  ink: "#fff6e4",
  full(o) {
    const K = kit(o, 420),
      { g, h, E, t } = K,
      B = h * 0.533;
    paint(K, "park", (q) => {
      q.fillStyle = lin(q, 0, 0, 0, B, [
        [0, "#14492d"],
        [1, "#2c7a42"],
      ]);
      q.fillRect(0, 0, 396, h);
      for (let i = 0; i < 520; i++) {
        const x = rnd(i, 1) * 410 - 6,
          y = rnd(i, 2) * B,
          [d] = near(E, x, y);
        if (d < 21) continue;
        const r = 5 + 6 * rnd(i, 3);
        q.fillStyle = "rgba(5,30,16,.4)";
        q.beginPath();
        q.arc(x + 2, y + 3, r, 0, TAU);
        q.fill();
        q.fillStyle = pick(["#1f6b3a", "#2f8a4a", "#4a9c4c", "#7fae45", "#c9a23c"], rnd(i, 4));
        q.beginPath();
        q.arc(x, y, r, 0, TAU);
        q.fill();
        q.fillStyle = "rgba(255,255,220,.14)";
        q.beginPath();
        q.arc(x - r * 0.3, y - r * 0.3, r * 0.5, 0, TAU);
        q.fill();
      }
      q.fillStyle = lin(q, 0, 0, 220, 0, [
        [0, "rgba(8,40,22,.93)"],
        [0.55, "rgba(8,40,22,.75)"],
        [1, "rgba(8,40,22,0)"],
      ]);
      q.fillRect(0, 0, 220, 104);
    });
    /* the display team's smoke */
    const pl = (z) => [410 - z * 262, h * 0.215 - Math.sin(z * Math.PI * 0.72) * 26 - z * 4],
      hd = t ? 0.72 + 0.28 * Math.min(1, t / 60) : 0.86;
    [
      ["#1fae5a", -9],
      ["#ffffff", 0],
      ["#e8202e", 9],
    ].forEach(([c, d]) => {
      for (let i = 0; i < 70; i++) {
        const z = (hd * i) / 70,
          [x, y] = pl(z),
          r = 9.5 - z * 6;
        g.fillStyle = css(rgb(c), 0.36 + 0.4 * z);
        g.beginPath();
        g.arc(x + rnd(i, d + 20) * 3, y + d * (1.15 - z * 0.35) + Math.sin(i + t / 9) * 0.9, r * 0.62 + 2, 0, TAU);
        g.fill();
      }
    });
    for (let i = 0; i < 7; i++) {
      const r = Math.ceil(i / 2),
        s = i % 2 ? 1 : -1,
        [x, y] = pl(hd + 0.045 - r * 0.022);
      g.save();
      g.translate(x, y + s * r * 5.4);
      g.rotate(0.12);
      g.fillStyle = "#0c2a6b";
      g.fill(new Path2D("M-8 0L0-1.6L4-6L6-6L4.5-1.2L8-1.6L8 1.6L4.5 1.2L6 6L4 6L0 1.6Z"));
      g.restore();
    }
    /* the crowd */
    g.save();
    g.translate(2, 5);
    rope(g, E, 29, "rgba(5,25,14,.45)");
    g.restore();
    rope(g, E, 28, "#f3efe4");
    rope(g, E, 25.5, "#4b4e55");
    const P = [];
    for (let i = 0; i < 1250; i++) {
      const e = E[Math.floor(rnd(i, 1) * 420)],
        d = (rnd(i, 2) - 0.5) * 24;
      P.push([e.x - e.ty * d, e.y + e.tx * d, i]);
    }
    P.sort((p, q) => p[1] - q[1]);
    for (const [x, y0, i] of P) {
      const y = y0 - (t ? Math.abs(Math.sin(t / 3 + i * 1.7 + x / 30)) * 2.6 : 0);
      g.fillStyle = pick(
        ["#e01325", "#c4101f", "#f0283a", "#e01325", "#b30d1a", "#ff3b4a", "#e01325", "#d3142a", "#c4101f", "#ffe9d0"],
        rnd(i, 3),
      );
      g.fillRect(x - 1.7, y - 1, 3.4, 4.2);
      g.fillStyle = pick(["#f2c9a0", "#d9a173", "#8a5a3c"], rnd(i, 4));
      g.beginPath();
      g.arc(x, y - 2.2, 1.25, 0, TAU);
      g.fill();
      if (i % 74 === 0) {
        g.strokeStyle = "#fff";
        g.lineWidth = 0.9;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 1, y - 15);
        g.stroke();
        const w = Math.sin(t / 4 + i) * 1.6;
        if (i % 148) {
          ["#1fae5a", "#fff", "#e8202e"].forEach((c, k) => {
            g.fillStyle = c;
            g.fillRect(x + 1 + k * 4.6, y - 15 + w * k * 0.4, 4.7, 8.4);
          });
        } else {
          g.fillStyle = "#ffd21f";
          g.fillRect(x + 1, y - 15, 14, 8.4);
          g.fillStyle = "#c4101f";
          g.fillRect(x + 1, y - 12.4 + w * 0.3, 14, 3);
        }
      }
    }
    /* road sign and banner */
    const px = 208,
      py = h * 0.375;
    g.save();
    g.translate(px, py);
    g.fillStyle = "#8f949b";
    g.fillRect(-30, 10, 3, 24);
    g.fillRect(28, 10, 3, 24);
    g.fillStyle = "#0b4ea2";
    g.strokeStyle = "#fff";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-54, -11);
    g.lineTo(46, -11);
    g.lineTo(59, 2);
    g.lineTo(46, 15);
    g.lineTo(-54, 15);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#fff";
    g.font = '400 14.5px "U Tup"';
    g.textAlign = "center";
    g.fillText("MARANELLO", -3, 7);
    g.restore();
    /* red panel, tricolour, and a scarlet single-seater from the fifties */
    g.fillStyle = lin(g, 0, B, 0, h, [
      [0, "#d3142a"],
      [1, "#8f0815"],
    ]);
    g.fillRect(0, B, 396, h);
    ["#0f8f4a", "#fff", "#c4101f"].forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(0, B - 3 + i * 4, 396, 4);
    });
    const cx = t ? ((t * 4.2 + 262) % 560) - 150 : 262;
    g.save();
    g.translate(cx, B - 3 + (t ? Math.sin(t * 1.3) * 0.5 : 0));
    g.scale(0.9, 0.9);
    if (t) {
      g.strokeStyle = "rgba(255,255,255,.6)";
      g.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        g.moveTo(-14 - i * 7, -7 - i * 4);
        g.lineTo(-44 - i * 13, -7 - i * 4);
        g.stroke();
      }
    }
    const bd = new Path2D("M0-13C6-27 24-33 46-32L54-37L60-31C82-31 106-27 118-17C120-11 117-7 110-7H8C2-7-1-9 0-13Z");
    g.fillStyle = "rgba(20,0,0,.4)";
    g.beginPath();
    g.ellipse(60, 1, 64, 4, 0, 0, TAU);
    g.fill();
    g.fillStyle = "#e01325";
    g.fill(bd);
    g.strokeStyle = "#5a0610";
    g.lineWidth = 1.6;
    g.stroke(bd);
    g.fillStyle = "rgba(255,255,255,.4)";
    g.fill(new Path2D("M66-28C84-28 100-25 110-19C96-22 80-24 64-24Z"));
    g.strokeStyle = "#d9deec";
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(84, -14);
    g.lineTo(20, -13);
    g.stroke();
    g.fillStyle = "#fff";
    g.beginPath();
    g.arc(24, -21, 7.4, 0, TAU);
    g.fill();
    g.fillStyle = "#111";
    g.font = '400 9.5px "U Tup"';
    g.textAlign = "center";
    g.fillText("27", 24, -17.6);
    g.fillStyle = "#f2c9a0";
    g.beginPath();
    g.arc(48, -37, 5, 0, TAU);
    g.fill();
    g.fillStyle = "#fff";
    g.beginPath();
    g.arc(48, -39, 5.6, Math.PI * 0.95, 0.15);
    g.fill();
    g.fillStyle = "rgba(190,225,255,.8)";
    g.beginPath();
    g.moveTo(56, -31);
    g.lineTo(60, -41);
    g.lineTo(63, -31);
    g.fill();
    for (const x of [22, 94]) {
      g.fillStyle = "#15100f";
      g.beginPath();
      g.arc(x, -9, 13, 0, TAU);
      g.fill();
      g.strokeStyle = "#d9deec";
      g.lineWidth = 1;
      for (let k = 0; k < 8; k++) {
        const w = (k * Math.PI) / 4 + t / 2.4;
        g.beginPath();
        g.moveTo(x, -9);
        g.lineTo(x + Math.cos(w) * 8.6, -9 + Math.sin(w) * 8.6);
        g.stroke();
      }
      g.beginPath();
      g.arc(x, -9, 8.6, 0, TAU);
      g.stroke();
      g.fillStyle = "#ffd21f";
      g.beginPath();
      g.arc(x, -9, 2.4, 0, TAU);
      g.fill();
    }
    g.restore();
    lower(o, "monza");
  },
};
export default theme;
