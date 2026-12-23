import { TAU, rnd, kit, trace, rope, rad } from "../kit";

/* Sepang: batik. The track is the line of wax that keeps the cloth white. */
const theme = {
  cls: "u-batik",
  title: "<b>Sepang</b>International Circuit",
  flat: 1,
  tilt: 0.94,
  box: [0.12, 0.215, 0.76, 0.28],
  ground: "#1a1450",
  ink: "#fff1d6",
  full(o) {
    const K = kit(o, 420),
      { g, h, E, t } = K;
    g.fillStyle = "#231a6b";
    g.fillRect(0, 0, 396, h);
    /* dye echoes spreading from the wax */
    const C = ["#1a1450", "#2b2590", "#0f6f8f", "#12a08f", "#0f6f8f", "#5a1f86", "#b0246f", "#e2543c", "#f39a2c"],
      ph = (t * 0.35) % 13;
    for (let i = 17; i >= 1; i--) {
      const w = 26 + (i - 1) * 13 + ph,
        k = (i - Math.floor((t * 0.35) / 13) + 900) % 9;
      rope(g, E, w * 1.55, C[k]);
      if (i % 2 === 0) rope(g, E, w * 1.55 - 9, "rgba(255,241,214,.55)", [0.1, 8]);
    }
    const hib = (x, y, r, a, c1, c2) => {
      g.save();
      g.translate(x, y);
      g.rotate(a + Math.sin(t / 22 + x) * 0.08);
      for (let k = 0; k < 5; k++) {
        g.save();
        g.rotate((k * TAU) / 5);
        const p = new Path2D(
          `M0 0C${-r * 0.62} ${-r * 0.3} ${-r * 0.62} ${-r * 0.95} ${-r * 0.18} ${-r}C0 ${-r * 0.88} ${r * 0.1} ${-r * 1.06} ${r * 0.3} ${-r * 0.93}C${r * 0.66} ${-r * 0.7} ${r * 0.45} ${-r * 0.2} 0 0Z`,
        );
        g.fillStyle = rad(g, 0, 0, 2, r, [
          [0, c2],
          [0.4, c1],
          [1, c1],
        ]);
        g.fill(p);
        g.strokeStyle = "#fff1d6";
        g.lineWidth = 1.7;
        g.stroke(p);
        g.lineWidth = 0.8;
        for (const d of [-0.2, 0, 0.2]) {
          g.beginPath();
          g.moveTo(0, -r * 0.2);
          g.quadraticCurveTo(d * r * 0.7, -r * 0.5, d * r * 1.2, -r * 0.78);
          g.stroke();
        }
        g.restore();
      }
      g.strokeStyle = "#ffd34d";
      g.lineWidth = 3;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(r * 0.3, -r * 0.3, r * 0.42, -r * 0.78);
      g.stroke();
      g.fillStyle = "#ffd34d";
      for (let k = 0; k < 7; k++) {
        g.beginPath();
        g.arc(r * (0.36 + 0.1 * Math.cos(k * 2.2)), -r * (0.62 + 0.03 * k), 1.9, 0, TAU);
        g.fill();
      }
      g.restore();
    };
    const leaf = (x, y, r, a) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      const p = new Path2D(
        `M0 0C${r * 0.3} ${-r * 0.42} ${r * 0.8} ${-r * 0.3} ${r} 0C${r * 0.8} ${r * 0.3} ${r * 0.3} ${r * 0.42} 0 0Z`,
      );
      g.fillStyle = "#0e8a63";
      g.fill(p);
      g.strokeStyle = "#fff1d6";
      g.lineWidth = 1.5;
      g.stroke(p);
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(r, 0);
      for (let k = 1; k < 5; k++)
        for (const s of [-1, 1]) {
          g.moveTo(r * k * 0.18, 0);
          g.lineTo(r * (k * 0.18 + 0.13), s * r * 0.17);
        }
      g.stroke();
      g.restore();
    };
    for (const [x, y, r, a] of [
      [36, h * 0.46, 54, -0.7],
      [60, h * 0.5, 50, 0.25],
      [352, h * 0.23, 50, 2.3],
      [372, h * 0.28, 52, 1.5],
      [350, h * 0.5, 56, -2.5],
      [20, h * 0.25, 44, 0.5],
    ])
      leaf(x, y, r, a);
    hib(38, h * 0.5, 43, 0.2, "#e2543c", "#5a0c33");
    hib(368, h * 0.215, 35, 1, "#ff7fae", "#8a1450");
    hib(366, h * 0.515, 40, 0.6, "#f7b52c", "#b0246f");
    hib(18, h * 0.225, 27, 2, "#ff7fae", "#8a1450");
    /* wax line with cracks */
    rope(g, E, 14, "#1a1450");
    rope(g, E, 10, "#fff6e2");
    g.save();
    trace(g, E);
    g.restore();
    g.strokeStyle = "rgba(43,37,144,.6)";
    g.lineWidth = 0.8;
    E.forEach((e, i) => {
      if (rnd(i, 2) < 0.62) return;
      const a = (rnd(i, 3) - 0.5) * 7;
      g.beginPath();
      g.moveTo(e.x - e.ty * 4.6, e.y + e.tx * 4.6);
      g.lineTo(e.x + e.tx * a, e.y + e.ty * a);
      g.lineTo(e.x + e.ty * 4.6 + e.tx * a * 0.4, e.y - e.tx * 4.6 + e.ty * a * 0.4);
      g.stroke();
    });
    g.fillStyle = rad(g, 20, 30, 30, 190, [
      [0, "rgba(20,14,66,.92)"],
      [0.55, "rgba(20,14,66,.75)"],
      [1, "rgba(20,14,66,0)"],
    ]);
    g.fillRect(0, 0, 220, 220);
    g.fillStyle = "#1a1450";
    g.fillRect(0, h * 0.528, 396, h);
    for (let x = 0; x < 396; x += 36) {
      g.fillStyle = "#e2543c";
      g.beginPath();
      g.moveTo(x, h * 0.528);
      g.lineTo(x + 18, h * 0.528 + 17);
      g.lineTo(x + 36, h * 0.528);
      g.fill();
      g.fillStyle = "#fff1d6";
      g.beginPath();
      g.arc(x + 18, h * 0.528 + 6, 2.3, 0, TAU);
      g.arc(x, h * 0.528 + 12, 1.7, 0, TAU);
      g.fill();
    }
    g.fillStyle = "#fff1d6";
    g.fillRect(0, h * 0.528 - 3, 396, 3);
  },
};
export default theme;
