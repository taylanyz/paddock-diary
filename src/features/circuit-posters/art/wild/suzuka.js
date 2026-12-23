import { TAU, rnd, kit, paint, rope, lin, rad, fig, outward } from "../kit";
import { lower } from "../lower/index";

/* Suzuka: the track is a cherry branch in full bloom, over water. */
const theme = {
  cls: "u-sakura",
  title: "<b>Suzuka</b>Circuit",
  flat: 1,
  fit: 1,
  tilt: 0.95,
  box: [0.11, 0.2, 0.82, 0.255],
  ground: "#fbdfe6",
  ink: "#4a1230",
  full(o) {
    const K = kit(o, 420),
      { g, h, E, t } = K,
      sea = h * 0.475;
    paint(K, "safak", (q) => {
      q.fillStyle = lin(q, 0, 0, 0, sea, [
        [0, "#8fb7dc"],
        [0.45, "#e6c6dc"],
        [0.8, "#ffd3d3"],
        [1, "#ffe6d2"],
      ]);
      q.fillRect(0, 0, 396, h);
      q.fillStyle = rad(q, 198, h * 0.3, 20, 190, [
        [0, "rgba(255,252,240,.95)"],
        [0.5, "rgba(255,240,235,.55)"],
        [1, "rgba(255,240,235,0)"],
      ]);
      q.fillRect(0, 0, 396, sea);
      for (const [y, a, c1, f] of [
        [sea - 26, 13, "#c3a9cb", 46],
        [sea - 10, 9, "#9c82b0", 31],
      ]) {
        q.fillStyle = c1;
        q.beginPath();
        q.moveTo(0, sea);
        for (let x = 0; x <= 396; x += 4) q.lineTo(x, y - a * Math.sin(x / f) - a * 0.5 * Math.sin((x / f) * 2.3 + 1));
        q.lineTo(396, sea);
        q.fill();
      }
      /* the circuit's big wheel */
      q.strokeStyle = "#6f5486";
      q.lineWidth = 1.6;
      const wx = 322,
        wy = sea - 38;
      q.beginPath();
      q.arc(wx, wy, 27, 0, TAU);
      q.moveTo(wx + 23, wy);
      q.arc(wx, wy, 23, 0, TAU);
      for (let k = 0; k < 12; k++) {
        const a = (k * TAU) / 12;
        q.moveTo(wx, wy);
        q.lineTo(wx + Math.cos(a) * 27, wy + Math.sin(a) * 27);
      }
      q.moveTo(wx, wy);
      q.lineTo(wx - 13, sea);
      q.moveTo(wx, wy);
      q.lineTo(wx + 13, sea);
      q.stroke();
      q.fillStyle = "#6f5486";
      for (let k = 0; k < 12; k++) {
        const a = (k * TAU) / 12;
        q.beginPath();
        q.arc(wx + Math.cos(a) * 28.5, wy + Math.sin(a) * 28.5, 3, 0, TAU);
        q.fill();
      }
      q.fillStyle = lin(q, 0, sea, 0, h * 0.56, [
        [0, "#e9b9cc"],
        [0.5, "#c9a3c9"],
        [1, "#fbdfe6"],
      ]);
      q.fillRect(0, sea, 396, h * 0.56 - sea);
      q.fillStyle = "#fbdfe6";
      q.fillRect(0, h * 0.555, 396, h);
      for (let k = 0; k < 44; k++) {
        q.fillStyle = "rgba(255,255,255,.45)";
        q.fillRect(rnd(k, 1) * 396, sea + 3 + rnd(k, 2) * h * 0.07, 8 + 26 * rnd(k, 3), 1.1);
      }
    });
    const flower = (x, y, r, a, op = 1, tone = 0) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.scale(1, 0.86);
      for (let k = 0; k < 5; k++) {
        g.rotate(TAU / 5);
        g.fillStyle = ["#ffc4d6", "#ffdbe6", "#ff9fbe"][tone];
        g.beginPath();
        g.moveTo(0, 0);
        g.bezierCurveTo(-r * 0.75 * op, -r * 0.35, -r * 0.6 * op, -r * 1.02, -r * 0.12, -r);
        g.lineTo(0, -r * 0.84);
        g.lineTo(r * 0.12, -r);
        g.bezierCurveTo(r * 0.6 * op, -r * 1.02, r * 0.75 * op, -r * 0.35, 0, 0);
        g.fill();
        g.strokeStyle = "rgba(200,60,110,.35)";
        g.lineWidth = 0.5;
        g.stroke();
      }
      g.fillStyle = "#d8316f";
      g.beginPath();
      g.arc(0, 0, r * 0.2, 0, TAU);
      g.fill();
      if (r > 5) {
        g.fillStyle = "#ffe27a";
        for (let k = 0; k < 5; k++) {
          g.beginPath();
          g.arc(Math.cos((k * TAU) / 5) * r * 0.36, Math.sin((k * TAU) / 5) * r * 0.36, 0.8, 0, TAU);
          g.fill();
        }
      }
      g.restore();
    };
    /* bough that carries the loop */
    const lo = E.reduce((b, e, i) => (e.x < E[b].x ? i : b), 0),
      a = E[lo],
      bough = (w, col) => {
        g.strokeStyle = col;
        g.lineCap = "round";
        let px = -14,
          py = h * 0.475;
        for (let i = 1; i <= 26; i++) {
          const z = i / 26,
            q = 1 - z,
            x = q * q * -14 + 2 * q * z * (a.x * 0.2) + z * z * a.x,
            y = q * q * h * 0.475 + 2 * q * z * (a.y + 34) + z * z * a.y;
          g.lineWidth = w + 15 * q;
          g.beginPath();
          g.moveTo(px, py);
          g.lineTo(x, y);
          g.stroke();
          px = x;
          py = y;
        }
      };
    bough(8, "#3d1a28");
    bough(3, "#6b3644");
    const out = outward(E),
      tw = [];
    for (let i = 14; i < 420; i += 33) {
      const e = E[i],
        n = out(e),
        L = 16 + 15 * rnd(i, 4),
        x = e.x + n[0] * L + e.tx * 9,
        y = e.y + n[1] * L + e.ty * 9 - 4;
      tw.push([x, y, i]);
      g.strokeStyle = "#4d2433";
      g.lineWidth = 2.4;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(e.x, e.y);
      g.quadraticCurveTo(e.x + n[0] * L * 0.6, e.y + n[1] * L * 0.6, x, y);
      g.stroke();
    }
    g.save();
    g.translate(2, 5);
    rope(g, E, 15, "rgba(110,50,90,.28)");
    g.restore();
    rope(g, E, 14, "#3d1a28");
    rope(g, E, 9.5, "#6b3644");
    g.save();
    g.translate(-1, -1.6);
    rope(g, E, 2, "rgba(225,165,165,.6)", [11, 6, 4, 7]);
    g.restore();
    /* blossom; hover sends a breeze round the lap */
    const br = (i) => (t ? Math.max(0, 1 - Math.abs(((((i - t * 2.6) % 420) + 420) % 420) - 30) / 30) : 0);
    for (let i = 0; i < 420; i += 8) {
      const e = E[i],
        n = out(e),
        d = 6 + 4.5 * rnd(i, 1),
        b = br(i);
      flower(
        e.x + n[0] * d,
        e.y + n[1] * d,
        4.4 + 2.6 * rnd(i, 2) + b * 3,
        rnd(i, 3) * 6 + b * 0.7,
        1,
        i % 5 === 0 ? 2 : i % 2,
      );
    }
    for (const [x, y, i] of tw) {
      const b = br(i);
      flower(x, y, 8.5 + b * 3, rnd(i, 5) * 6 + b, 1, 0);
      flower(x + 8, y + 5, 6, rnd(i, 6) * 6, 1, 1);
      g.fillStyle = "#e0447f";
      g.beginPath();
      g.ellipse(x - 7, y - 5, 2.4, 3.4, 0.5, 0, TAU);
      g.fill();
    }
    for (let i = 0; i < 46; i++) {
      const y = (rnd(i, 1) * sea + t * (0.7 + rnd(i, 2))) % sea,
        x = ((((rnd(i, 3) * 430 - t * (0.5 + rnd(i, 4)) + Math.sin(t / 14 + i) * 7) % 430) + 430) % 430) - 14;
      if (x < 150 && y < 98) continue;
      g.save();
      g.translate(x, y);
      g.rotate(rnd(i, 5) * 6 + t / 18);
      g.scale(1, 0.45 + 0.5 * Math.abs(Math.sin(t / 12 + i)));
      g.fillStyle = i % 3 ? "#ffb3ca" : "#fff0f4";
      g.beginPath();
      g.moveTo(0, 5);
      g.bezierCurveTo(-5, 1, -4, -5, -0.8, -4.6);
      g.lineTo(0, -3.4);
      g.lineTo(0.8, -4.6);
      g.bezierCurveTo(4, -5, 5, 1, 0, 5);
      g.fill();
      g.restore();
    }
    for (let i = 0; i < 60; i++) {
      g.fillStyle = i % 3 ? "#ffb3ca" : "#fff0f4";
      g.beginPath();
      g.ellipse(
        ((rnd(i, 7) * 410 + t * 0.25) % 410) - 6,
        sea + 5 + rnd(i, 8) * h * 0.066,
        3.6,
        1.5,
        rnd(i, 9) * 3,
        0,
        TAU,
      );
      g.fill();
    }
    g.fillStyle = "#c81e4c";
    g.beginPath();
    g.roundRect(329, h * 0.6, 44, 82, 4);
    g.fill();
    fig(g, "suzu", 351, h * 0.6 + 23, 33, "#fff0f4");
    fig(g, "ka", 351, h * 0.6 + 60, 33, "#fff0f4");
    lower(o, "suzuka");
  },
};
export default theme;
