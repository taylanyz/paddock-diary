import { TAU, rnd, lin, rad } from "../kit";
import { circ, ell, path } from "../shapes";
import { glow, rect, bloom } from "./shared";

const rodriguez = (q, done) => {
  const C = ["#ff4f8b", "#ffb020", "#1fc2b4", "#ff6a3c", "#a05bd8", "#ffd23a"];
  const banner = (y, n, off, w, h) => {
    q.strokeStyle = "#ffe9c4";
    q.lineWidth = 1.2;
    q.beginPath();
    for (let x = 0; x <= 396; x += 6) q.lineTo(x, y + 7 * Math.sin((x / 396) * Math.PI));
    q.stroke();
    for (let i = 0; i < n; i++) {
      const x = off + i * (w + 5),
        Z = y + 7 * Math.sin(((x + w / 2) / 396) * Math.PI);
      q.save();
      q.translate(x, Z);
      q.rotate(Math.cos(((x + w / 2) / 396) * Math.PI) * 0.055);
      q.fillStyle = C[(i + (off ? 3 : 0)) % 6];
      q.beginPath();
      q.moveTo(0, 0);
      q.lineTo(w, 0);
      q.lineTo(w, h - 6);
      for (let k = 5; k >= 0; k--) q.arc((k + 0.5) * (w / 6), h - 6, w / 12, 0, Math.PI);
      q.closePath();
      q.fill();
      q.globalCompositeOperation = "destination-out";
      q.fillStyle = "#000";
      const m = w / 2,
        z = h * 0.45;
      if (i % 2) {
        for (let k = 0; k < 8; k++) {
          q.save();
          q.translate(m, z);
          q.rotate((k * TAU) / 8);
          q.beginPath();
          q.ellipse(0, -8.5, 2.4, 5, 0, 0, TAU);
          q.fill();
          q.restore();
        }
        q.beginPath();
        q.arc(m, z, 2, 0, TAU);
        q.fill();
      } else {
        q.beginPath();
        q.ellipse(m, z - 1, 10.5, 10, 0, 0, TAU);
        q.rect(m - 6, z + 6, 12, 7);
        q.fill();
        q.globalCompositeOperation = "source-over";
        q.fillStyle = C[(i + (off ? 3 : 0)) % 6];
        for (const s of [-1, 1]) {
          q.beginPath();
          q.arc(m + s * 4.4, z - 1, 3, 0, TAU);
          q.fill();
        }
        q.beginPath();
        q.moveTo(m, z + 2);
        q.lineTo(m + 2, z + 6);
        q.lineTo(m - 2, z + 6);
        q.fill();
        for (const k of [-3, 0, 3]) q.fillRect(m + k - 0.5, z + 8.5, 1, 4.5);
        q.globalCompositeOperation = "destination-out";
        q.fillStyle = "#000";
      }
      for (const [a, b] of [
        [5, 5],
        [w - 5, 5],
        [5, h - 11],
        [w - 5, h - 11],
      ]) {
        q.beginPath();
        q.moveTo(a, b - 3);
        q.lineTo(a + 3, b);
        q.lineTo(a, b + 3);
        q.lineTo(a - 3, b);
        q.fill();
      }
      for (let k = 0; k < 6; k++) {
        q.beginPath();
        q.arc((k + 0.5) * (w / 6), h - 5, 1.7, 0, TAU);
        q.fill();
      }
      q.globalCompositeOperation = "source-over";
      q.restore();
    }
  };
  glow(q, 610, 230, 158, [
    [0, "rgba(255,130,40,.6)"],
    [1, "rgba(255,110,40,0)"],
  ]);
  banner(480, 7, 3, 51, 44);
  /* marigold altar */
  for (let i = 0; i < 74; i++) {
    const x = rnd(i, 1) * 404 - 4,
      y = 576 + (i / 74) * 44,
      r = 8 + 5 * rnd(i, 3),
      c = ["#ff9a1c", "#ffb52e", "#f2711c"][i % 3];
    circ(q, x, y + 1.5, r, "rgba(70,10,30,.45)");
    for (const [k, z] of [
      [1, c],
      [0.68, "#ffc64a"],
      [0.36, "#e8641a"],
    ])
      bloom(q, x, y, r * k * 1.05, z, z, 9);
  }
  if (done) return;
  const candle = (x, y, h, c) => {
    q.fillStyle = rad(q, x, y - h - 9, 1, 34, [
      [0, "rgba(255,225,130,.85)"],
      [1, "rgba(255,170,60,0)"],
    ]);
    q.fillRect(x - 34, y - h - 43, 68, 68);
    rect(
      q,
      x - 7,
      y - h,
      14,
      h,
      lin(q, x - 7, 0, x + 7, 0, [
        [0, "#fff6e0"],
        [0.5, c],
        [1, "#c9a878"],
      ]),
      2,
    );
    ell(q, x, y - h, 7, 2, "#fffbe8");
    path(q, `M${x - 7} ${y - h}V${y - h + 9}Q${x - 5} ${y - h + 13} ${x - 3.5} ${y - h + 8}V${y - h + 3}`, "#fffbe8");
    path(
      q,
      `M${x} ${y - h - 19}C${x + 7} ${y - h - 9} ${x + 4} ${y - h - 2} ${x} ${y - h - 2}C${x - 4} ${y - h - 2} ${x - 7} ${y - h - 9} ${x} ${y - h - 19}Z`,
      "#ffb020",
    );
    path(
      q,
      `M${x} ${y - h - 12}C${x + 3.5} ${y - h - 7} ${x + 2} ${y - h - 3} ${x} ${y - h - 3}C${x - 2} ${y - h - 3} ${x - 3.5} ${y - h - 7} ${x} ${y - h - 12}Z`,
      "#fff6c8",
    );
  };
  candle(56, 572, 22, "#ffe3c2");
  candle(98, 572, 14, "#ffd0dc");
  candle(292, 590, 32, "#ffe3c2");
  candle(342, 590, 24, "#ffd0dc");
};
export default rodriguez;
