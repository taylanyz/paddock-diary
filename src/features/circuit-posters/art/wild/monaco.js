import { TAU, rnd, even, kit, paint, rope, rad } from "../kit";
import { lower } from "../lower/index";

/* Monaco: the track as a diamond necklace in its velvet case. */
const theme = {
  cls: "u-kolye",
  title: "<b>Monaco</b>Circuit de Monaco",
  flat: 1,
  fit: 1,
  tilt: 1,
  box: [0.09, 0.21, 0.82, 0.28],
  ground: "#3b0a1a",
  ink: "#f6e7c8",
  full(o) {
    const K = kit(o, 400),
      { g, h, E, t, c } = K;
    paint(K, "kadife", (q) => {
      q.fillStyle = "#3b0a1a";
      q.fillRect(0, 0, 396, h);
      q.fillStyle = rad(q, 190, h * 0.34, 20, 330, [
        [0, "#8c1737"],
        [0.55, "#5a0f26"],
        [1, "#26050f"],
      ]);
      q.fillRect(0, 0, 396, h);
      for (let i = 0; i < 13; i++) {
        q.strokeStyle = i % 2 ? "rgba(0,0,0,.17)" : "rgba(255,150,170,.07)";
        q.lineWidth = 15 + 12 * rnd(i, 1);
        q.beginPath();
        q.moveTo(-20 + i * 36, -10);
        q.bezierCurveTo(10 + i * 30, h * 0.2, -60 + i * 44, h * 0.42, -20 + i * 36, h + 10);
        q.stroke();
      }
      for (let i = 0; i < 5000; i++) {
        q.fillStyle = rnd(i, 3) > 0.5 ? "rgba(255,170,190,.05)" : "rgba(0,0,0,.09)";
        q.fillRect(rnd(i, 1) * 396, rnd(i, 2) * h, 1.2, 1.2);
      }
    });
    g.save();
    g.translate(3, 8);
    rope(g, E, 13, "rgba(10,0,5,.42)");
    g.restore();
    const n = Math.round(E.len / 12),
      S = even(
        E.map((e) => ({ x: e.x, t: e.y, m: 0 })),
        n,
      ),
      hp = K.pj(...c.corners.find((q) => q[0] === 6).slice(1)),
      bi = S.reduce(
        (b, s, i) => (Math.hypot(s.x - hp.x, s.y - hp.y) < Math.hypot(S[b].x - hp.x, S[b].y - hp.y) ? i : b),
        0,
      );
    rope(g, E, 3, "#d8c08a");
    const gem = (x, y, r, rot, i) => {
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.fillStyle = "#e9d8a6";
      g.beginPath();
      g.arc(0, 0, r * 1.16, 0, TAU);
      g.fill();
      g.fillStyle = "#b9cfe6";
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.fill();
      for (let k = 0; k < 8; k++) {
        const a = (k * TAU) / 8,
          v = 0.5 + 0.5 * Math.sin(k * 2.4 + i * 1.7 + t / 7);
        g.fillStyle = v > 0.7 ? "#fff" : v > 0.45 ? "#dbe9f8" : v > 0.22 ? "#93b2d4" : "#54779f";
        g.beginPath();
        g.moveTo(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5);
        g.lineTo(Math.cos(a + TAU / 16) * r, Math.sin(a + TAU / 16) * r);
        g.lineTo(Math.cos(a + TAU / 8) * r * 0.5, Math.sin(a + TAU / 8) * r * 0.5);
        g.fill();
      }
      g.fillStyle = (i + Math.floor(t / 9)) % 3 ? "#eef6ff" : "#fff";
      g.beginPath();
      for (let k = 0; k < 8; k++) g.lineTo(Math.cos((k * TAU) / 8) * r * 0.52, Math.sin((k * TAU) / 8) * r * 0.52);
      g.fill();
      g.restore();
    };
    S.forEach((s, i) => i !== bi && gem(s.x, s.y, i % 6 === 0 ? 7.4 : 5.6, i, i));
    /* the hairpin is the great ruby */
    const s = S[bi];
    g.save();
    g.translate(s.x, s.y);
    g.shadowColor = "rgba(255,40,80,.8)";
    g.shadowBlur = 16;
    g.fillStyle = "#e9d8a6";
    g.beginPath();
    g.roundRect(-14, -17, 28, 34, 8);
    g.fill();
    g.shadowBlur = 0;
    const oc = (a, b, col) => {
      g.fillStyle = col;
      g.beginPath();
      for (const [x, y] of [
        [-a + 4, -b],
        [a - 4, -b],
        [a, -b + 4],
        [a, b - 4],
        [a - 4, b],
        [-a + 4, b],
        [-a, b - 4],
        [-a, -b + 4],
      ])
        g.lineTo(x, y);
      g.fill();
    };
    oc(12, 15, "#8e0620");
    oc(9.5, 12.5, "#d3123f");
    oc(6.5, 9.5, "#ff4a72");
    g.fillStyle = "rgba(255,255,255,.75)";
    g.beginPath();
    g.moveTo(-6, -9);
    g.lineTo(4, -9);
    g.lineTo(-6, 3);
    g.fill();
    g.restore();
    const tw = (x, y, r) => {
      g.fillStyle = "#fff";
      g.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k * TAU) / 8,
          q = k % 2 ? r * 0.12 : r;
        g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
      }
      g.fill();
    };
    S.forEach((s, i) => {
      const v = Math.sin(i * 12.9 + t / 8);
      if (v > 0.93 && i !== bi) tw(s.x - 1, s.y - 1, (v - 0.93) * 170 + 4);
    });
    g.strokeStyle = "#c9a24e";
    g.lineWidth = 2;
    g.strokeRect(9, 9, 378, h - 18);
    g.lineWidth = 0.8;
    g.strokeRect(13.5, 13.5, 369, h - 27);
    lower(o, "monaco");
  },
};
export default theme;
