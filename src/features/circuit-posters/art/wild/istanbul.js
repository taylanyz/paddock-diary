import { stars } from "../engine";
import { TAU, rnd, pick, kit, paint, rope, lin, rad } from "../kit";

const box = (g, x, y, w, h, c) => {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
};
const at = (g, x, y, k, fn, f = 1) => {
  g.save();
  g.translate(x, y);
  g.scale(k * f, k);
  fn();
  g.restore();
};

/* Istanbul Grand Prix 2027: the track is a mahya, the lamps strung between minarets. */
const TULIP = "M0 0C-9-6-13-18-10-30C-7-26-5-23-4-19C-4-27-2-35 0-41C2-35 4-27 4-19C5-23 7-26 10-30C13-18 9-6 0 0Z";
const carnation = (g, x, y, r, col, w) => {
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI + (i * Math.PI) / 8;
    g.fillStyle = i % 2 ? col : w;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a - 0.2) * r * 0.86, y + Math.sin(a - 0.2) * r * 0.86);
    g.lineTo(x + Math.cos(a - 0.1) * r, y + Math.sin(a - 0.1) * r);
    g.lineTo(x + Math.cos(a) * r * 0.88, y + Math.sin(a) * r * 0.88);
    g.lineTo(x + Math.cos(a + 0.1) * r, y + Math.sin(a + 0.1) * r);
    g.lineTo(x + Math.cos(a + 0.2) * r * 0.86, y + Math.sin(a + 0.2) * r * 0.86);
    g.fill();
  }
  g.fillStyle = "#1c8f8a";
  g.beginPath();
  g.moveTo(x - r * 0.24, y);
  g.lineTo(x + r * 0.24, y);
  g.lineTo(x, y + r * 0.5);
  g.fill();
};
/* The lap in lamps, hung on ropes between two minarets; Turn 8 burns red. */
const mahya = (K, top, x1 = 22, x2 = 374) => {
  const { g, h, E, t, c } = K;
  const rp = (x) => {
    const z = (x - x1) / (x2 - x1);
    return top + 30 + 4 * z * (1 - z) * -6;
  };
  g.strokeStyle = "rgba(255,236,190,.42)";
  g.lineWidth = 0.8;
  for (const dy of [0, 34, 72]) {
    g.beginPath();
    g.moveTo(x1, top + 30 + dy);
    g.quadraticCurveTo(198, top + 42 + dy, x2, top + 30 + dy);
    g.stroke();
  }
  E.forEach((e, k) => {
    if (k % 5 === 0 && e.y < h * 0.36) {
      g.beginPath();
      g.moveTo(e.x, rp(e.x) + 4);
      g.lineTo(e.x, e.y);
      g.stroke();
    }
  });
  const q8 = c.corners.find((q) => q[0] === 8),
    p8 = K.pj(q8[1], q8[2]);
  rope(g, E, 1, "rgba(255,240,200,.5)");
  g.save();
  E.forEach((e, k) => {
    const r8 = Math.hypot(e.x - p8.x, e.y - p8.y) < 50,
      fl = 0.8 + 0.2 * Math.sin(k * 2.3 + t / 3),
      w = t ? 0.7 + 0.6 * Math.exp(-((((((k - t * 0.9) % 190) + 190) % 190) - 20) ** 2) / 60) : 1;
    g.fillStyle = rad(g, e.x, e.y, 0, 7 * w, [
      [0, r8 ? "rgba(255,70,50,.6)" : "rgba(255,190,80,.42)"],
      [1, "rgba(255,170,60,0)"],
    ]);
    g.fillRect(e.x - 10, e.y - 10, 20, 20);
    g.fillStyle = r8 ? "#ffd9d0" : "#fff8dc";
    g.beginPath();
    g.arc(e.x, e.y, 2.1 * fl * Math.min(1.3, w), 0, TAU);
    g.fill();
  });
  g.restore();
  g.save();
  g.font = '400 25px "U Berkshire"';
  g.textAlign = "center";
  g.shadowColor = "#ff3a28";
  g.shadowBlur = 12;
  g.fillStyle = "#ffe3dc";
  g.fillText("8", p8.x + 19, p8.y - 3);
  g.restore();
};
/* Iznik tiles under the title. */
const iznik = (K, pan) => {
  const { h } = K;
  paint(K, "cini", (q) => {
    const s = 66;
    q.fillStyle = "#0a3a78";
    q.fillRect(0, pan, 396, h);
    for (let y = pan + 26, j = 0; y < h; y += s, j++)
      for (let i = 0; i < 6; i++) {
        const x = i * s,
          cx = x + s / 2,
          cy = y + s / 2;
        q.fillStyle = pick(["#0c4087", "#0a3a78", "#0e468f"], rnd(i, j));
        q.fillRect(x + 0.7, y + 0.7, s - 1.4, s - 1.4);
        q.save();
        q.globalAlpha = 0.42;
        q.translate(cx, cy);
        for (let k = 0; k < 4; k++) {
          q.rotate(Math.PI / 2);
          q.strokeStyle = "#2ab7ae";
          q.lineWidth = 1.6;
          q.beginPath();
          q.moveTo(0, -7);
          q.quadraticCurveTo(15, -16, 31, -31);
          q.stroke();
          q.save();
          q.translate(0, -9);
          q.scale(0.42, 0.42);
          q.fillStyle = "#7fb8ee";
          q.fill(new Path2D(TULIP));
          q.restore();
          q.fillStyle = "#2ab7ae";
          q.beginPath();
          q.ellipse(18, -14, 6, 2.6, -0.5, 0, TAU);
          q.fill();
          q.fillStyle = "#c9e4fa";
          q.beginPath();
          q.arc(s / 2, -s / 2, 8, 0, TAU);
          q.fill();
          q.fillStyle = "#c8362c";
          q.beginPath();
          q.arc(s / 2, -s / 2, 3.4, 0, TAU);
          q.fill();
        }
        q.fillStyle = "#c9e4fa";
        q.beginPath();
        q.arc(0, 0, 4.6, 0, TAU);
        q.fill();
        q.restore();
        q.strokeStyle = "rgba(255,255,255,.1)";
        q.strokeRect(x + 0.7, y + 0.7, s - 1.4, s - 1.4);
      }
    q.fillStyle = "#f6f4ec";
    q.fillRect(0, pan, 396, 27);
    q.fillStyle = "#0f57a8";
    q.fillRect(0, pan, 396, 2.6);
    q.fillRect(0, pan + 24.4, 396, 2.6);
    for (let i = 0; i < 12; i++) {
      const x = 16.5 + i * 33;
      if (i % 2) carnation(q, x, pan + 17, 11, "#d4342a", "#e85a45");
      else {
        q.save();
        q.translate(x, pan + 18);
        q.scale(0.36, 0.36);
        q.fillStyle = "#0f57a8";
        q.fill(new Path2D(TULIP));
        q.restore();
        q.strokeStyle = "#1c8f8a";
        q.lineWidth = 1.4;
        for (const z of [-1, 1]) {
          q.beginPath();
          q.moveTo(x, pan + 18);
          q.quadraticCurveTo(x + z * 8, pan + 23, x + z * 12, pan + 13);
          q.stroke();
        }
      }
    }
    q.fillStyle = lin(q, 0, pan + 27, 0, h, [
      [0, "rgba(6,28,66,.45)"],
      [1, "rgba(6,28,66,0)"],
    ]);
    q.fillRect(0, pan + 27, 396, h);
  });
};
const circ = (g, x, y, r, c) => {
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
};
const poly = (g, p, c) => {
  g.fillStyle = c;
  g.beginPath();
  p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
  g.closePath();
  g.fill();
};
const nazar = (g, x, y, r) => {
  circ(g, x, y, r, "#0a1c52");
  circ(g, x, y, r * 0.92, "#1546c0");
  circ(g, x, y, r * 0.62, "#fff");
  circ(g, x, y, r * 0.42, "#5cc4f2");
  circ(g, x, y, r * 0.22, "#0a0f24");
  circ(g, x - r * 0.4, y - r * 0.48, r * 0.16, "rgba(255,255,255,.9)");
};
/* p: wall, shade, lead (roofs), light, line */
const finial = (g, x, y, k, c) => {
  box(g, x - 0.7 * k, y - 9 * k, 1.4 * k, 9 * k, c);
  circ(g, x, y - 4 * k, 1.7 * k, c);
  g.strokeStyle = c;
  g.lineWidth = 1.3 * k;
  g.beginPath();
  g.arc(x, y - 11.5 * k, 2.6 * k, -0.6, Math.PI + 0.6);
  g.stroke();
};
const minare = (g, x, y, H, w, p, lamps = 1) => {
  const n = w > 7 ? 3 : 2;
  box(g, x - w * 0.72, y - H * 0.16, w * 1.44, H * 0.16, p.wall);
  box(g, x - w / 2, y - H * 0.82, w, H * 0.68, p.wall);
  box(g, x + w * 0.12, y - H * 0.82, w * 0.38, H * 0.82, p.shade);
  for (let i = 0; i < n; i++) {
    const Y = y - H * (0.78 - i * 0.19);
    poly(
      g,
      [
        [x - w * 0.5, Y + w * 0.75],
        [x + w * 0.5, Y + w * 0.75],
        [x + w * 0.98, Y],
        [x - w * 0.98, Y],
      ],
      p.shade,
    );
    box(g, x - w, Y - w * 0.36, w * 2, w * 0.38, p.wall);
    if (lamps) for (let k = -2; k < 3; k++) circ(g, x + k * w * 0.4, Y - w * 0.14, Math.max(0.7, w * 0.13), p.light);
  }
  poly(
    g,
    [
      [x - w * 0.62, y - H * 0.82],
      [x + w * 0.62, y - H * 0.82],
      [x, y - H * 0.98],
    ],
    p.lead,
  );
  finial(g, x, y - H * 0.975, w / 9, "#ffd77a");
};
const pencere = (g, x, y, w, h, c) => {
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y - h + w / 2, w / 2, Math.PI, 0);
  g.lineTo(x + w / 2, y);
  g.lineTo(x - w / 2, y);
  g.fill();
};
const kubbe = (g, x, y, r, p, k = 0.8, rib = 5) => {
  g.fillStyle = p.lead;
  g.beginPath();
  g.ellipse(x, y, r, r * k, 0, Math.PI, 0);
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = "rgba(0,0,20,.2)";
  g.fillRect(x + r * 0.25, y - r, r, r);
  g.restore();
  g.strokeStyle = "rgba(255,255,255,.2)";
  g.lineWidth = 0.6;
  for (let i = 1; i < rib; i++) {
    g.beginPath();
    g.ellipse(
      x,
      y,
      Math.abs(r * (1 - (2 * i) / rib)),
      r * k,
      0,
      i < rib / 2 ? Math.PI : Math.PI * 1.5,
      i < rib / 2 ? Math.PI * 1.5 : TAU,
    );
    g.stroke();
  }
};
/* Hagia Sophia seen from the square: 262 wide, 128 high, its four unequal minarets included */
const ayasofya = (g, x, y, k, p) =>
  at(g, x, y, k, () => {
    minare(g, -94, 0, 112, 6, p);
    minare(g, 94, 0, 112, 6, p);
    box(g, -88, -26, 176, 26, p.wall);
    box(g, 30, -26, 58, 26, p.shade);
    for (const a of [-74, -52, 52, 74]) kubbe(g, a, -26, 11, p, 0.7);
    box(g, -90, -28, 180, 3, p.lead);
    box(g, -70, -50, 140, 24, p.wall);
    box(g, 26, -50, 44, 24, p.shade);
    kubbe(g, -52, -48, 19, p, 0.95);
    kubbe(g, 52, -48, 19, p, 0.95);
    /* great arch with its window wall */
    g.fillStyle = p.shade;
    g.beginPath();
    g.arc(0, -50, 40, Math.PI, 0);
    g.fill();
    g.fillStyle = p.wall;
    g.beginPath();
    g.arc(0, -50, 34, Math.PI, 0);
    g.fill();
    for (let i = -3; i < 4; i++) pencere(g, i * 8.4, -54, 4.4, 9, p.light);
    for (let i = -2; i < 3; i++) pencere(g, i * 8.4, -67, 4.2, 8.4, p.light);
    for (const a of [-44, 44]) {
      box(g, a - 9, -80, 18, 54, p.wall);
      box(g, a + 1, -80, 8, 54, p.shade);
      poly(
        g,
        [
          [a - 11, -80],
          [a + 11, -80],
          [a + 6, -87],
          [a - 6, -87],
        ],
        p.lead,
      );
      pencere(g, a - 3, -56, 4, 9, p.light);
    }
    box(g, -37, -93, 74, 10, p.wall);
    for (let i = -7; i < 8; i++) pencere(g, i * 4.8, -84.5, 2.6, 6.6, p.light);
    kubbe(g, 0, -92, 38, p, 0.72, 9);
    finial(g, 0, -119, 1.1, "#ffd77a");
    for (let i = -6; i < 7; i++) pencere(g, i * 13, -7, 5, 12, p.light);
    minare(g, -120, 0, 122, 9, { ...p, wall: p.brick || p.wall, shade: p.brick2 || p.shade });
    minare(g, 120, 0, 122, 9, p);
  });
/* the Maiden's Tower: 86 wide, 96 high */
const kizkulesi = (g, x, y, k, p, t = 0) =>
  at(g, x, y, k, () => {
    g.fillStyle = p.rock || "#5d5a63";
    g.beginPath();
    g.moveTo(-46, 3);
    g.quadraticCurveTo(-40, -8, -22, -7);
    g.lineTo(30, -7);
    g.quadraticCurveTo(42, -7, 47, 3);
    g.closePath();
    g.fill();
    box(g, -34, -20, 66, 14, p.wall);
    box(g, 8, -20, 24, 14, p.shade);
    for (let i = 0; i < 8; i++) box(g, -34 + i * 8.6, -23, 5.4, 4, p.wall);
    for (let i = 0; i < 5; i++) pencere(g, -27 + i * 12, -9, 3.4, 7, p.light);
    box(g, -26, -35, 30, 13, p.wall);
    poly(
      g,
      [
        [-30, -34],
        [8, -34],
        [2, -42],
        [-24, -42],
      ],
      p.roof || "#b5482f",
    );
    for (let i = 0; i < 3; i++) box(g, -22 + i * 9, -31, 4, 6, p.light);
    box(g, 0, -62, 20, 42, p.wall);
    box(g, 12, -62, 8, 42, p.shade);
    pencere(g, 6, -46, 4.4, 8, p.light);
    pencere(g, 6, -30, 4.4, 8, p.light);
    box(g, -4, -65, 28, 4, p.shade);
    g.strokeStyle = p.wall;
    g.lineWidth = 0.9;
    for (let i = 0; i < 8; i++) {
      g.beginPath();
      g.moveTo(-3 + i * 3.7, -65);
      g.lineTo(-3 + i * 3.7, -70);
      g.stroke();
    }
    box(g, -4, -70.6, 28, 1.2, p.wall);
    box(g, 3, -78, 14, 13, p.wall);
    for (let i = 0; i < 3; i++) pencere(g, 5.6 + i * 4.4, -67, 2.8, 8, p.light);
    g.fillStyle = p.lead;
    g.beginPath();
    g.moveTo(0, -78);
    g.quadraticCurveTo(2, -87, 10, -94);
    g.quadraticCurveTo(18, -87, 20, -78);
    g.fill();
    box(g, 9.4, -109, 1.2, 16, p.lead);
    g.fillStyle = "#e30a17";
    g.beginPath();
    g.moveTo(10.6, -109);
    g.quadraticCurveTo(16, -111 - Math.sin(t / 5) * 1.5, 24, -108 + Math.sin(t / 5) * 1.5);
    g.lineTo(24, -99 + Math.sin(t / 5) * 1.5);
    g.quadraticCurveTo(16, -102 - Math.sin(t / 5) * 1.5, 10.6, -100);
    g.fill();
    circ(g, 16, -104.6, 2.3, "#fff");
    circ(g, 16.8, -104.6, 1.8, "#e30a17");
    circ(g, 19.4, -104.4, 0.9, "#fff");
  });
const galata = (g, x, y, k, p) =>
  at(g, x, y, k, () => {
    box(g, -14, -70, 28, 70, p.wall);
    box(g, 3, -70, 11, 70, p.shade);
    for (const Y of [-14, -30, -46]) for (const a of [-8, 0, 8]) pencere(g, a, Y, 3.4, 7, p.light);
    box(g, -17, -73, 34, 4, p.shade);
    box(g, -13, -84, 26, 12, p.wall);
    for (let i = -2; i < 3; i++) pencere(g, i * 5, -74, 3, 8, p.light);
    box(g, -15, -87, 30, 3.4, p.shade);
    poly(
      g,
      [
        [-15, -87],
        [15, -87],
        [0, -112],
      ],
      p.lead,
    );
    finial(g, 0, -111, 1, "#ffd77a");
  });
/* birds */
const ucan = (g, x, y, k, f, s = 1) =>
  at(
    g,
    x,
    y,
    k,
    () => {
      for (const [d, c] of [
        [1, "#c3ccda"],
        [-1, "#eef2f7"],
      ]) {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(d * 2, -2);
        g.quadraticCurveTo(d * 10, -15 - f, d * 27, -10 - f * 1.7);
        g.quadraticCurveTo(d * 15, -6 - f * 0.5, d * 6, 3);
        g.closePath();
        g.fill();
        poly(
          g,
          [
            [d * 27, -10 - f * 1.7],
            [d * 20, -12.4 - f * 1.4],
            [d * 19.6, -7.8 - f],
          ],
          "#2b3342",
        );
      }
      g.fillStyle = "#fff";
      g.beginPath();
      g.moveTo(-13, 2);
      g.quadraticCurveTo(-4, -6, 9, -3.4);
      g.quadraticCurveTo(15, -2, 13, 1);
      g.quadraticCurveTo(2, 7, -13, 2);
      g.fill();
      poly(
        g,
        [
          [-11, 2.4],
          [-18, 0.6],
          [-17, 4.4],
        ],
        "#fff",
      );
      circ(g, 12, -1.6, 3.5, "#fff");
      poly(
        g,
        [
          [15, -2.4],
          [20, -0.6],
          [15, 0.4],
        ],
        "#f2a31b",
      );
      circ(g, 13, -2.4, 0.7, "#111");
    },
    s,
  );
/* cats: f = fur, d = stripes, b = belly */
const TEKIR = { f: "#c98242", d: "#8a4f1e", b: "#f6e2c4" };
const KARA = { f: "#23222c", d: "#23222c", b: "#23222c" };
const BEYAZ = { f: "#f4efe6", d: "#e2a35c", b: "#fff" };
const kulak = (g, c, y, s = 1) => {
  for (const d of [-1, 1]) {
    poly(
      g,
      [
        [d * 10, y + 1],
        [d * 9.4, y - 12.5],
        [d * 1.6, y - 7.4],
      ],
      c.f,
    );
    if (s)
      poly(
        g,
        [
          [d * 8.2, y - 3],
          [d * 8, y - 9.4],
          [d * 3.8, y - 6.6],
        ],
        "#e79aa0",
      );
  }
};
const oturan = (g, x, y, k, c, t, o = {}) =>
  at(
    g,
    x,
    y,
    k,
    () => {
      const w = Math.sin(t / 11 + x) * (t ? 5 : 0);
      g.lineCap = "round";
      g.strokeStyle = c.f;
      g.lineWidth = 5.4;
      g.beginPath();
      g.moveTo(9, -4);
      g.bezierCurveTo(24, -1, 29, -10, 22 + w, -21);
      g.stroke();
      g.strokeStyle = c.d;
      g.lineWidth = 5.4;
      g.beginPath();
      g.moveTo(22 + w, -21);
      g.lineTo(22.6 + w, -19);
      g.stroke();
      g.fillStyle = c.f;
      g.beginPath();
      g.moveTo(-13, 0);
      g.bezierCurveTo(-19, -13, -11, -25, -7.5, -31);
      g.lineTo(7.5, -31);
      g.bezierCurveTo(11, -25, 19, -13, 13, 0);
      g.closePath();
      g.fill();
      if (!o.arka) {
        g.fillStyle = c.b;
        g.beginPath();
        g.ellipse(0, -17, 6, 12, 0, 0, TAU);
        g.fill();
        g.fillStyle = c.f;
        g.fillRect(-7, -14, 14, 14);
        g.fillStyle = c.b;
        for (const d of [-1, 1]) {
          g.beginPath();
          g.ellipse(d * 4, -1.8, 4.3, 2.6, 0, 0, TAU);
          g.fill();
        }
        g.strokeStyle = "rgba(0,0,0,.28)";
        g.lineWidth = 0.8;
        g.beginPath();
        g.moveTo(0, -13);
        g.lineTo(0, -1);
        g.stroke();
      }
      g.strokeStyle = c.d;
      g.lineWidth = 1.8;
      if (o.arka)
        for (const Y of [-25, -19, -13]) {
          for (const d of [-1, 1]) {
            g.beginPath();
            g.moveTo(d * (8 + (-Y < 20 ? 3 : 0)), Y + 1);
            g.quadraticCurveTo(d * 5, Y + 3, d * 3, Y);
            g.stroke();
          }
        }
      kulak(g, c, -37, !o.arka);
      g.fillStyle = c.f;
      g.beginPath();
      g.ellipse(0, -37.5, 11, 9.6, 0, 0, TAU);
      g.fill();
      g.strokeStyle = c.d;
      g.lineWidth = 1.5;
      for (const a of [-3, 0, 3]) {
        g.beginPath();
        g.moveTo(a, -46);
        g.lineTo(a * 0.8, -42.4);
        g.stroke();
      }
      if (!o.arka) {
        g.fillStyle = c.b;
        g.beginPath();
        g.ellipse(0, -33.6, 5, 3.7, 0, 0, TAU);
        g.fill();
        const kirp = t && Math.floor(t / 3 + x) % 22 === 0;
        for (const d of [-1, 1]) {
          if (kirp) {
            g.strokeStyle = "#111";
            g.lineWidth = 1;
            g.beginPath();
            g.moveTo(d * 4.5 - 2.4, -38);
            g.lineTo(d * 4.5 + 2.4, -38);
            g.stroke();
          } else {
            g.fillStyle = "#c9e265";
            g.beginPath();
            g.ellipse(d * 4.6, -38.4, 2.5, 2.7, 0, 0, TAU);
            g.fill();
            g.fillStyle = "#111";
            g.beginPath();
            g.ellipse(d * 4.6, -38.4, 0.9, 2.3, 0, 0, TAU);
            g.fill();
          }
          g.strokeStyle = "rgba(255,255,255,.75)";
          g.lineWidth = 0.6;
          for (const q of [-1.6, 0.6]) {
            g.beginPath();
            g.moveTo(d * 5, -33.6 + q * 0.4);
            g.lineTo(d * 15, -34 + q * 2);
            g.stroke();
          }
        }
        poly(
          g,
          [
            [-1.5, -35.6],
            [1.5, -35.6],
            [0, -33.8],
          ],
          "#e58a92",
        );
      }
      if (o.nazar) {
        g.strokeStyle = "#d8202f";
        g.lineWidth = 2.2;
        g.beginPath();
        g.moveTo(-8, -29.4);
        g.quadraticCurveTo(0, -26, 8, -29.4);
        g.stroke();
        if (!o.arka) nazar(g, 0, -25, 3.6);
      }
    },
    o.s || 1,
  );
const uyuyan = (g, x, y, k, c, t, s = 1) =>
  at(
    g,
    x,
    y,
    k,
    () => {
      const n = t ? Math.sin(t / 14) * 0.7 : 0;
      g.fillStyle = c.f;
      g.beginPath();
      g.moveTo(-24, 0);
      g.bezierCurveTo(-30, -15 - n, -10, -23 - n, 6, -19 - n);
      g.bezierCurveTo(22, -16, 28, -6, 24, 0);
      g.closePath();
      g.fill();
      g.strokeStyle = c.d;
      g.lineWidth = 2;
      for (const a of [-13, -6, 1]) {
        g.beginPath();
        g.moveTo(a, -19 - n);
        g.quadraticCurveTo(a - 2, -14, a - 1, -11);
        g.stroke();
      }
      g.save();
      g.translate(15, 29);
      kulak(g, c, -37);
      g.restore();
      g.fillStyle = c.f;
      g.beginPath();
      g.ellipse(15, -8, 10.6, 8.4, 0, 0, TAU);
      g.fill();
      g.fillStyle = c.b;
      g.beginPath();
      g.ellipse(15, -4.6, 4.8, 3.2, 0, 0, TAU);
      g.fill();
      g.strokeStyle = "#1b1410";
      g.lineWidth = 1;
      for (const d of [-1, 1]) {
        g.beginPath();
        g.arc(15 + d * 4.6, -9.4, 2, 0.2, Math.PI - 0.2);
        g.stroke();
      }
      g.strokeStyle = c.d;
      g.lineWidth = 5;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(-22, -3);
      g.quadraticCurveTo(-8, 2, 6, -2);
      g.stroke();
    },
    s,
  );
/* city ferry, side view: 130 long */
const vapur = (g, x, y, k, t, s = 1) =>
  at(
    g,
    x,
    y,
    k,
    () => {
      g.fillStyle = "rgba(255,255,255,.6)";
      for (let i = 0; i < 9; i++)
        circ(g, -60 - i * 5, 2 + Math.sin(i * 2 + t / 4), 4.6 - i * 0.4, `rgba(255,255,255,${0.6 - i * 0.06})`);
      for (let i = 0; i < 6; i++)
        circ(g, -6 - i * 11, -53 - i * 9 + Math.sin(t / 9 + i), 4 + i * 2.1, `rgba(225,228,238,${0.5 - i * 0.075})`);
      g.fillStyle = "#14224f";
      g.beginPath();
      g.moveTo(-64, -13);
      g.lineTo(68, -13);
      g.quadraticCurveTo(62, 2, 54, 5);
      g.lineTo(-54, 5);
      g.quadraticCurveTo(-62, 2, -64, -13);
      g.fill();
      box(g, -62, -14, 128, 3, "#e8a92c");
      box(g, -56, -26, 112, 12, "#fbf6e8");
      box(g, -48, -37, 92, 11, "#fbf6e8");
      box(g, -58, -27, 118, 2, "#b5792e");
      box(g, -50, -38.4, 98, 2.2, "#b5792e");
      for (let i = 0; i < 12; i++) box(g, -51 + i * 8.8, -23, 5.6, 5.6, "#ffd77a");
      for (let i = 0; i < 9; i++) box(g, -43 + i * 9.4, -34.4, 6, 5.4, "#ffd77a");
      box(g, 26, -48, 17, 10, "#fbf6e8");
      box(g, 28, -46, 13, 4.6, "#3a5f86");
      poly(
        g,
        [
          [-8, -38],
          [8, -38],
          [6, -55],
          [-6, -55],
        ],
        "#f2b32a",
      );
      box(g, -6.4, -55, 12.8, 5, "#14224f");
      circ(g, 0, -45, 3.4, "#e30a17");
      for (const X of [-40, -20, 46]) {
        g.strokeStyle = "#fff";
        g.lineWidth = 1.8;
        g.beginPath();
        g.arc(X, -8, 2.8, 0, TAU);
        g.stroke();
      }
    },
    s,
  );
const deniz = (K, y0, y1, a, b, glow = "rgba(255,214,130,.5)", x0 = 198) => {
  const { g, t } = K;
  g.fillStyle = lin(g, 0, y0, 0, y1, [
    [0, a],
    [1, b],
  ]);
  g.fillRect(0, y0, 396, y1 - y0);
  for (let k = 0; k < 85; k++) {
    const z = rnd(k, 1),
      y = y0 + 2 + z * (y1 - y0 - 3),
      near = k % 3 === 0,
      x = near ? x0 + (rnd(k, 2) - 0.5) * (30 + z * 90) : rnd(k, 2) * 420 - 12;
    g.fillStyle = near ? glow : "rgba(255,255,255,.2)";
    g.fillRect(x + Math.sin(t / 14 + k) * 5, y, (5 + 17 * rnd(k, 3)) * (0.5 + z * 0.6), 1.1);
  }
};
const bulut = (g, x, y, k, c) => {
  g.fillStyle = c;
  for (const [a, b, w] of [
    [0, 0, 62],
    [-20, -5, 38],
    [18, -6, 44],
    [4, -11, 24],
  ]) {
    g.beginPath();
    g.roundRect(x + (a - w / 2) * k, y + b * k, w * k, 7 * k, 3.5 * k);
    g.fill();
  }
};
const uzak = (g, S, c, l, c2) => {
  g.fillStyle = c2;
  g.beginPath();
  g.moveTo(0, S);
  for (let x = 0; x <= 396; x += 6) g.lineTo(x, S - 15 - 8 * Math.sin(x / 41 + 1) - 4 * Math.sin(x / 13));
  g.lineTo(396, S);
  g.fill();
  for (let i = 0; i < 64; i++) {
    const x = i * 6.4 - 6,
      H = 5 + 9 * rnd(i, 61);
    box(g, x, S - H, 7, H, c);
    if (rnd(i, 62) > 0.35) box(g, x + 2, S - H + 2.4, 1.6, 1.8, l);
  }
};
/* small rope charms at both ends of the mahya */
const uclar = (g, top) => {
  for (const [x, s] of [
    [22, 1],
    [374, -1],
  ]) {
    g.strokeStyle = "#d8202f";
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x + s * 13, top + 102);
    g.lineTo(x + s * 13, top + 113);
    g.stroke();
    nazar(g, x + s * 13, top + 119, 6);
  }
};

/* The chosen Istanbul view: sunset, old city and Galata far off, the bridge, the Maiden's Tower, a small ferry, cats on the wall. */
const theme = {
  cls: "u-istanbul",
  title: "<b>İstanbul</b>",
  place: "İstanbul, Türkiye",
  flat: 1,
  fit: 1,
  tilt: 0.86,
  box: [0.1, 0.158, 0.8, 0.215],
  ground: "#0a3a78",
  ink: "#fff",
  sub(c) {
    const d = Math.ceil((new Date(c.at) - Date.now()) / 864e5);
    return `İstanbul Park, 5,338 km, 14 viraj${d > 0 ? `<strong>Yarışa ${d} gün</strong>` : ""}`;
  },
  podium(c, fin) {
    return fin
      ? null
      : [1, 0, 2]
          .map(
            (i) =>
              `<li class="st pre"><svg viewBox="-16 -44 32 80" aria-hidden="true"><path d="M0 0Q3 16 0 36" stroke="#2ab7ae" stroke-width="2.4" fill="none"/><path d="M0 36Q-13 26-11 6Q-5 20 0 36ZM0 36Q13 26 11 6Q5 20 0 36Z" fill="#2ab7ae"/><path d="${TULIP}" fill="${["#e2322b", "#ff6a3c", "#ffb12e"][i]}"/></svg><i style="height:${[68, 52, 40][i] / 3.96}cqw">${i + 1}</i></li>`,
          )
          .join("");
  },
  full(o) {
    const K = kit(o, 190),
      { g, h, t, c } = K,
      pan = h * 0.555,
      S = pan - 62,
      top = h * 0.165,
      P1 = 232,
      P2 = 352;
    paint(K, "karma", (q) => {
      q.fillStyle = lin(q, 0, 0, 0, S, [
        [0, "#2a1a5e"],
        [0.35, "#8a3478"],
        [0.7, "#f0705a"],
        [1, "#ffc76a"],
      ]);
      q.fillRect(0, 0, 396, S + 2);
      stars(q, 396, h * 0.16, c, 26, "#fff");
      circ(q, 262, S - 13, 48, "rgba(255,240,170,.24)");
      circ(q, 262, S - 13, 29, "#fff0a8");
      bulut(q, 74, S - 62, 1.05, "rgba(255,210,150,.36)");
      bulut(q, 330, S - 88, 0.8, "rgba(255,190,150,.35)");
      uzak(q, S, "#a64a70", "#ffe49a", "#c65d74");
      const p = { wall: "#a84a72", shade: "#83386a", lead: "#6d2f68", light: "#ffe49a" };
      ayasofya(q, 84, S + 1, 0.47, p);
      at(q, 158, S + 1, 0.25, () => {
        minare(q, -46, 0, 110, 8, p);
        minare(q, 46, 0, 110, 8, p);
        box(q, -34, -34, 68, 34, p.wall);
        kubbe(q, -24, -34, 14, p);
        kubbe(q, 24, -34, 14, p);
        kubbe(q, 0, -44, 27, p);
      });
      galata(q, 192, S + 1, 0.42, p);
      /* bridge: deck, towers, cables, hangers with lamps */
      const k = "#5a2560",
        deck = (x) => S - 17 - 3 * Math.sin(((x - 206) / 190) * Math.PI),
        kb = (x) =>
          x < P1
            ? S - 18 - 50 * Math.max(0, (x - 206) / (P1 - 206)) ** 1.6
            : x > P2
              ? S - 18 - 50 * Math.max(0, 1 - (x - P2) / 60) ** 1.6
              : S - 25 - 43 * ((x - (P1 + P2) / 2) / ((P2 - P1) / 2)) ** 2;
      q.strokeStyle = k;
      q.lineWidth = 3.2;
      q.beginPath();
      for (let x = 204; x <= 396; x += 4) q.lineTo(x, deck(x));
      q.stroke();
      for (const x of [P1, P2]) {
        box(q, x - 5, S - 69, 3.2, 71, k);
        box(q, x + 1.8, S - 69, 3.2, 71, k);
        for (const y of [57, 37]) box(q, x - 5, S - y, 10, 2.8, k);
        circ(q, x, S - 71, 1.7, "#ff5a4a");
      }
      q.lineWidth = 1.5;
      q.beginPath();
      for (let x = 206; x <= 396; x += 2) q.lineTo(x, kb(x));
      q.stroke();
      q.lineWidth = 0.6;
      for (let x = 211; x < 396; x += 6) {
        q.beginPath();
        q.moveTo(x, kb(x));
        q.lineTo(x, deck(x));
        q.stroke();
        circ(q, x, kb(x), 1, "#fff3c4");
      }
    });
    deniz(K, S, pan, "#ff9f62", "#7a3f86", "rgba(255,244,180,.75)", 262);
    vapur(g, t ? ((196 + t * 0.4) % 480) - 40 : 196, S + 17, 0.34, t);
    kizkulesi(
      g,
      306,
      pan - 23,
      0.78,
      { wall: "#ffe9c9", shade: "#d58f7c", lead: "#6d3d72", light: "#ffb52e", rock: "#5c3560" },
      t,
    );
    const dk = { wall: "#43205a", shade: "#2f1546", lead: "#2f1546", light: "#ffe08a" };
    for (const x of [22, 374]) minare(g, x, pan, pan - top - 9, 9, dk);
    mahya(K, top);
    uclar(g, top);
    for (const [i, x, y, k, s] of [
      [0, 252, S + 24, 0.44, -1],
      [1, 150, S + 27, 0.38, 1],
      [2, 120, S - 70, 0.4, 1],
    ])
      ucan(
        g,
        x + Math.sin(t / 21 + i * 2) * 10,
        y + Math.cos(t / 16 + i) * 4,
        k,
        t ? Math.sin(t / 2.7 + i) * 6 : i * 3,
        s,
      );
    /* garden wall and its regulars */
    paint(K, "duvar", (q) => {
      box(q, 31, pan - 13, 334, 14, "#6a3a5c");
      box(q, 31, pan - 16, 334, 4, "#b0708a");
      for (let i = 0; i < 21; i++) {
        box(q, 31 + i * 16, pan - 7, 14, 1, "rgba(40,12,50,.4)");
        box(q, 31 + i * 16 + (i % 2) * 6, pan - 12, 1, 5, "rgba(40,12,50,.35)");
        box(q, 37 + i * 16, pan - 6, 1, 6, "rgba(40,12,50,.35)");
      }
    });
    oturan(g, 86, pan - 15, 0.8, TEKIR, t, { arka: 1, nazar: 1 });
    oturan(g, 116, pan - 15, 0.72, KARA, t + 9, { arka: 1, s: -1 });
    uyuyan(g, 214, pan - 15, 0.74, BEYAZ, t);
    iznik(K, pan);
  },
};
export default theme;
