import { TAU, rnd, kit, paint, rope, lin, rad, fig, outward } from "../kit";
import { lower } from "../lower/index";

/* Sharpest places on the track, well apart. */
const peaks = (E, min, gap) => {
  const n = E.length,
    v = E.map((e, i) => {
      const a = E[(i + n - 6) % n],
        b = E[(i + 6) % n];
      return [Math.abs(a.tx * b.ty - a.ty * b.tx) + (a.tx * b.tx + a.ty * b.ty < 0 ? 1 : 0), i];
    }).sort((a, b) => b[0] - a[0]),
    o = [];
  for (const [k, i] of v)
    if (k > min && o.every((j) => Math.min(Math.abs(i - j), n - Math.abs(i - j)) > gap)) o.push(i);
  return o;
};

/* Montreal: hot maple syrup poured on snow. */
const theme = {
  cls: "u-akca",
  title: "<b>Montréal</b>Circuit Gilles Villeneuve",
  flat: 1,
  tilt: 0.9,
  box: [0.04, 0.2, 0.9, 0.32],
  ground: "#5a3118",
  ink: "#fff4df",
  full(o) {
    const K = kit(o, 420),
      { g, h, E, t } = K,
      B = h * 0.53;
    paint(K, "kar", (q) => {
      q.fillStyle = lin(q, 0, 0, 396, B, [
        [0, "#c9dcef"],
        [0.4, "#f4f9fe"],
        [1, "#dfeaf5"],
      ]);
      q.fillRect(0, 0, 396, h);
      for (let i = 0; i < 70; i++) {
        const x = rnd(i, 1) * 396,
          y = rnd(i, 2) * B,
          r = 14 + 40 * rnd(i, 3);
        q.fillStyle = rad(q, x - r * 0.25, y - r * 0.3, 1, r, [
          [0, "rgba(255,255,255,.75)"],
          [0.7, "rgba(255,255,255,.12)"],
          [1, "rgba(150,180,215,.0)"],
        ]);
        q.fillRect(x - r, y - r, r * 2, r * 2);
        q.fillStyle = rad(q, x + r * 0.4, y + r * 0.5, 1, r * 0.7, [
          [0, "rgba(120,155,200,.17)"],
          [1, "rgba(120,155,200,0)"],
        ]);
        q.fillRect(x - r, y - r, r * 3, r * 3);
      }
      for (let i = 0; i < 420; i++) {
        q.fillStyle = i % 4 ? "rgba(140,170,210,.4)" : "#fff";
        q.fillRect(rnd(i, 4) * 396, rnd(i, 5) * B, 1.5, 1.5);
      }
      for (let y = B, j = 0; y < h; y += 46, j++) {
        q.fillStyle = ["#6a3b1d", "#5a3118", "#64381c"][j % 3];
        q.fillRect(0, y, 396, 46);
        q.fillStyle = "rgba(20,8,2,.55)";
        q.fillRect(0, y, 396, 2.4);
        for (let k = 0; k < 16; k++) {
          q.strokeStyle = `rgba(${k % 2 ? "30,12,4" : "190,120,70"},.2)`;
          q.lineWidth = 1;
          const z = y + 4 + rnd(k, j) * 40;
          q.beginPath();
          q.moveTo(0, z);
          q.bezierCurveTo(130, z + 5 * (rnd(k, j + 3) - 0.5), 260, z - 6 * (rnd(k, j + 5) - 0.5), 396, z);
          q.stroke();
        }
      }
      q.fillStyle = "#fbfdff";
      q.beginPath();
      q.moveTo(0, B - 12);
      for (let x = 0; x <= 396; x += 18)
        q.quadraticCurveTo(x + 9, B + 5 + 15 * rnd(x, 3), x + 18, B - 1 + 5 * rnd(x, 7));
      q.lineTo(396, B - 20);
      q.lineTo(0, B - 20);
      q.fill();
      q.fillStyle = lin(q, 0, B - 26, 0, B - 6, [
        [0, "rgba(251,253,255,0)"],
        [1, "#fbfdff"],
      ]);
      q.fillRect(0, B - 26, 396, 20);
    });
    /* melted groove, syrup, light */
    g.save();
    g.translate(1.5, 3);
    rope(g, E, 25, "rgba(120,150,190,.45)");
    g.restore();
    rope(g, E, 22, "rgba(255,255,255,.9)");
    rope(g, E, 18, "#7a3206");
    const e0 = E[Math.round(E.length * 0.62)];
    g.fillStyle = "#7a3206";
    for (const i of peaks(E, 0.35, 26).slice(0, 6)) {
      const e = E[i],
        n = outward(E)(e);
      g.beginPath();
      g.ellipse(e.x + n[0] * 7, e.y + n[1] * 7 + 2, 9, 7, 0, 0, TAU);
      g.fill();
    }
    rope(g, E, 14.5, "#b4540c");
    rope(g, E, 9.5, "#dd7f16");
    g.save();
    g.translate(-1, -1.6);
    rope(g, E, 4.6, "#f9b13c");
    g.restore();
    g.save();
    g.translate(-2.2, -3);
    rope(g, E, 1.8, "rgba(255,250,225,.95)", [26, 13, 6, 20]);
    g.restore();
    if (t)
      for (let k = 0; k < 30; k++) {
        const i = (Math.floor(t * 1.7) - k * 2 + 840) % 420,
          e = E[i];
        g.fillStyle = `rgba(255,244,200,${0.7 * (1 - k / 30)})`;
        g.beginPath();
        g.arc(e.x - 1, e.y - 2, 5.4 * (1 - k / 40), 0, TAU);
        g.fill();
      }
    /* the stick that rolls it up */
    g.save();
    g.translate(e0.x, e0.y);
    g.rotate(0.82);
    g.fillStyle = "rgba(90,120,165,.4)";
    g.beginPath();
    g.roundRect(-5, 2, 80, 12, 6);
    g.fill();
    g.fillStyle = "#e9c892";
    g.beginPath();
    g.roundRect(-8, -6, 82, 12, 6);
    g.fill();
    g.fillStyle = "#d2a869";
    g.fillRect(6, 2, 60, 1.6);
    g.fillRect(14, -2.4, 46, 1.1);
    g.fillStyle = "#a54a0a";
    g.beginPath();
    g.ellipse(-3, 0, 17, 14, 0, 0, TAU);
    g.fill();
    g.fillStyle = "#e58b1e";
    g.beginPath();
    g.ellipse(-5, -2, 12, 9, 0, 0, TAU);
    g.fill();
    g.strokeStyle = "#ffd27a";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(-5, -2, 6, 2.6, 5);
    g.stroke();
    g.restore();
    for (const [x, y, s, r, col] of [
      [46, h * 0.215, 40, -0.5, "#d3222a"],
      [354, h * 0.52, 46, 0.6, "#e8541c"],
      [30, h * 0.5, 30, 0.9, "#c21820"],
      [322, h * 0.245, 26, 0.2, "#f08a1c"],
    ]) {
      const d = Math.sin(t / 20 + x) * 0.12;
      fig(g, "maple-leaf", x + 2, y + 4, s, "rgba(70,100,145,.35)", r + d);
      fig(g, "maple-leaf", x, y, s, col, r + d);
    }
    lower(o, "villeneuve");
  },
};
export default theme;
