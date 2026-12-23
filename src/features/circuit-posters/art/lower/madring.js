import { TAU, lin } from "../kit";
import { at, circ, ell, line, path } from "../shapes";

const madring = (q, done) => {
  const tier = (y, a, w, c0, c1, k) => {
    const Y = (x) => y + a * Math.abs(Math.sin((x + k) / w));
    q.beginPath();
    q.moveTo(0, y - 50);
    for (let x = 0; x <= 396; x += 2) q.lineTo(x, Y(x));
    q.lineTo(396, y - 50);
    q.closePath();
    q.save();
    q.shadowColor = "rgba(40,0,8,.65)";
    q.shadowBlur = 9;
    q.shadowOffsetY = 5;
    q.fillStyle = lin(q, 0, y - 34, 0, y + a, [
      [0, c0],
      [1, c1],
    ]);
    q.fill();
    q.restore();
    q.save();
    q.clip();
    for (let i = 0; i < 30; i++) {
      const x = ((i + 0.5) * w * Math.PI) / 2 - k;
      q.strokeStyle = i % 2 ? "rgba(60,0,12,.45)" : "rgba(255,190,170,.2)";
      q.lineWidth = i % 2 ? 3 : 2;
      q.beginPath();
      q.moveTo(x + (i % 2 ? 3 : -2), y - 32);
      q.quadraticCurveTo(x, y - 14, x, y + a);
      q.stroke();
    }
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 24; i++) circ(q, i * 18 + (j % 2) * 9 - 6, y - 25 + j * 13, 2.7, "#fff0cf");
    q.restore();
    q.strokeStyle = "#e8b64c";
    q.lineWidth = 2.2;
    q.beginPath();
    for (let x = 0; x <= 396; x += 2) q.lineTo(x, Y(x));
    q.stroke();
  };
  tier(628, 10, 17, "#b3182f", "#7c0f22", 4);
  tier(598, 11, 17, "#d5263c", "#96142a", 30);
  tier(566, 11, 17, "#c41c34", "#7f0f24", 12);
  /* a lace shawl falls over the top of it */
  q.fillStyle = "#7c0f22";
  q.beginPath();
  q.moveTo(0, 470);
  for (let i = 0; i < 12; i++) q.quadraticCurveTo(i * 33 + 16.5, 545, i * 33 + 33, 524);
  q.lineTo(396, 470);
  q.fill();
  for (let i = 0; i < 12; i++) {
    const x = i * 33 + 16.5;
    q.strokeStyle = "rgba(232,182,76,.9)";
    q.lineWidth = 1.4;
    q.beginPath();
    q.moveTo(x - 16.5, 524);
    q.quadraticCurveTo(x, 545, x + 16.5, 524);
    q.stroke();
    for (let k = -1; k < 2; k++)
      line(
        q,
        [
          [x + k * 8, 533 - Math.abs(k) * 3],
          [x + k * 8, 543 - Math.abs(k) * 3],
        ],
        1,
        "#e8b64c",
      );
    circ(q, x, 527, 2.4, "#e8b64c");
  }
  if (done) return;
  /* carnation */
  at(q, 76, 512, 1.05, -0.2, (g) => {
    path(g, "M4 10C12 30 24 38 42 44", null, "#2f6b34", 3.4);
    path(
      g,
      "M14 28C26 16 40 20 46 26C36 34 24 36 14 28ZM8 20C-6 24-16 36-16 44C-4 42 6 34 8 20Z",
      "#3f8a42",
      "#24552a",
      1.2,
    );
    for (const [r, n, c] of [
      [25, 13, "#b20f28"],
      [20, 11, "#e0304a"],
      [14, 9, "#f4566a"],
      [8, 7, "#ff8d95"],
    ])
      for (let k = 0; k < n; k++) {
        const a = (k * TAU) / n + r;
        g.save();
        g.rotate(a);
        path(
          g,
          `M0 0C${-r * 0.42} ${-r * 0.5} ${-r * 0.36} ${-r} ${-r * 0.2} ${-r}L${-r * 0.08} ${-r * 0.86}L0 ${-r * 1.05}L${r * 0.1} ${-r * 0.86}L${r * 0.22} ${-r}C${r * 0.36} ${-r} ${r * 0.42} ${-r * 0.5} 0 0Z`,
          c,
          "rgba(90,0,16,.5)",
          0.7,
        );
        g.restore();
      }
  });
  /* castanets */
  at(q, 316, 518, 1.05, 0.12, (g) => {
    path(g, "M-8-28C-30-40-46-24-40-10C-36 0-50 8-44 22M8-28C30-40 44-26 40-14C36-2 50 4 46 20", null, "#e8b64c", 2.6);
    for (const [x, r, f] of [
      [-15, -0.35, 0],
      [15, 0.32, 1],
    ])
      at(g, x, 2, 1, r, (u) => {
        ell(u, 2, 4, 18, 22, "rgba(40,0,8,.5)");
        path(
          u,
          "M-9-24C-4-28 4-28 9-24L10-18C20-12 21 8 12 18C5 25-5 25-12 18C-21 8-20-12-10-18Z",
          "#5a2a12",
          "#2c1206",
          2,
        );
        ell(u, -2, 1, 11, 14, "#8a4a22");
        ell(u, -4, -3, 5, 7, "#b9713a", 0.3);
        circ(u, -4, -20, 1.6, "#1c0a04");
        circ(u, 4, -20, 1.6, "#1c0a04");
        if (f) path(u, "M-6 10Q0 15 7 10", null, "rgba(255,220,170,.45)", 1.4);
      });
    path(g, "M-20-28C-8-36 8-36 20-27", null, "#e4322b", 4);
    path(g, "M0-33C-12-46-20-38-14-32ZM0-33C12-46 20-38 14-32Z", "#e4322b", "#7c0f22", 1.2);
    circ(g, 0, -33, 3, "#ffd36b");
  });
};
export default madring;
