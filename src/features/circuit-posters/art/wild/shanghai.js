import { TAU, kit, paint, rad, fig } from "../kit";
import { lower } from "../lower/index";

/* Shanghai: the lap is a dragon chasing its pearl. */
const theme = {
  cls: "u-ejder",
  title: "<b>Shanghai</b>International Circuit",
  flat: 1,
  fit: 1,
  tilt: 1,
  box: [0.11, 0.205, 0.78, 0.285],
  ground: "#b3121d",
  ink: "#ffe3a0",
  full(o) {
    const K = kit(o, 420),
      { g, h, E, t } = K,
      n = E.length;
    paint(K, "bulut", (q) => {
      q.fillStyle = rad(q, 198, h * 0.34, 20, 430, [
        [0, "#e2322b"],
        [0.5, "#b3121d"],
        [1, "#6d0512"],
      ]);
      q.fillRect(0, 0, 396, h);
      const cl = (x, y, s, a) => {
        q.save();
        q.translate(x, y);
        q.scale(s, s);
        q.strokeStyle = `rgba(255,205,110,${a})`;
        q.lineWidth = 2;
        q.lineCap = "round";
        for (const [dx, dy, r] of [
          [0, 0, 17],
          [25, 5, 12],
          [-24, 6, 12],
        ]) {
          q.beginPath();
          for (let k = 0; k < 44; k++) {
            const w = (k / 43) * TAU * 1.5 + Math.PI * 0.9,
              rr = r * (1 - k / 52);
            q.lineTo(dx + Math.cos(w) * rr, dy + Math.sin(w) * rr);
          }
          q.stroke();
        }
        for (const l of [0, 6]) {
          q.beginPath();
          q.moveTo(-44 + l, 20 + l);
          q.lineTo(44 - l, 20 + l);
          q.stroke();
        }
        q.restore();
      };
      for (const [x, y, s, a] of [
        [42, h * 0.25, 0.8, 0.55],
        [352, h * 0.24, 0.9, 0.55],
        [52, h * 0.52, 1, 0.6],
        [338, h * 0.53, 1.1, 0.6],
        [202, 60, 0.7, 0.4],
        [120, h * 0.8, 0.9, 0.16],
        [330, h * 0.74, 1.2, 0.16],
        [30, h * 0.95, 1.2, 0.16],
      ])
        cl(x, y, s, a);
    });
    /* open the loop so there is a head and a tail */
    const m = n - 22,
      B = [];
    for (let i = 0; i < m; i++) {
      const e = E[(n - 10 - i + n) % n],
        w = Math.sin(i / 15 - t / 7) * (t ? 2.4 : 1.2) * Math.min(1, i / 30),
        z = i / m;
      B.push({
        x: e.x + e.ty * w,
        y: e.y - e.tx * w,
        tx: -e.tx,
        ty: -e.ty,
        r: 1.2 * (z < 0.1 ? 8.5 + z * 25 : 11 * Math.pow(1 - (z - 0.1) / 0.9, 0.42) + 1.2),
      });
    }
    const tube = (d, col) => {
      g.strokeStyle = col;
      g.lineCap = "round";
      for (let i = m - 2; i >= 0; i--) {
        g.lineWidth = (B[i].r + d) * 2;
        g.beginPath();
        g.moveTo(B[i].x, B[i].y);
        g.lineTo(B[i + 1].x, B[i + 1].y);
        g.stroke();
      }
    };
    g.save();
    g.translate(4, 8);
    tube(0, "rgba(60,0,8,.4)");
    g.restore();
    /* fins */
    for (let i = 6; i < m - 6; i += 6) {
      const b = B[i],
        r = b.r;
      g.fillStyle = i % 12 ? "#ff7a1c" : "#ffd34d";
      g.strokeStyle = "#5c0610";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(b.x + b.ty * r * 0.7 - b.tx * 4, b.y - b.tx * r * 0.7 - b.ty * 4);
      g.lineTo(b.x + b.ty * (r + 7.5) + b.tx * 5, b.y - b.tx * (r + 7.5) + b.ty * 5);
      g.lineTo(b.x + b.ty * r * 0.7 + b.tx * 4, b.y - b.tx * r * 0.7 + b.ty * 4);
      g.fill();
      g.stroke();
    }
    tube(1.4, "#5c0610");
    tube(0, "#13895a");
    for (let i = m - 3; i > 2; i -= 3) {
      const b = B[i],
        a = Math.atan2(b.ty, b.tx);
      for (const s of [-0.5, 0.05, 0.55]) {
        const x = b.x + b.ty * b.r * -s,
          y = b.y - b.tx * b.r * -s,
          r = b.r * 0.4;
        g.fillStyle = (i / 3 + Math.floor(t / 5)) % 7 < 1.5 ? "#c8ffd0" : i % 2 ? "#2fc07f" : "#1fa56b";
        g.beginPath();
        g.arc(x, y, r, a + Math.PI / 2, a - Math.PI / 2);
        g.fill();
        g.strokeStyle = "rgba(3,60,38,.6)";
        g.lineWidth = 0.8;
        g.stroke();
      }
      g.strokeStyle = "#ffd98a";
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(b.x - b.ty * b.r * 0.72, b.y + b.tx * b.r * 0.72);
      g.lineTo(b.x - b.ty * b.r, b.y + b.tx * b.r);
      g.stroke();
    }
    /* claws */
    for (const z of [0.2, 0.36, 0.6, 0.76]) {
      const b = B[Math.round(z * m)],
        a = Math.atan2(b.ty, b.tx) + 1.9 + Math.sin(t / 8 + z * 20) * 0.14;
      g.save();
      g.translate(b.x - b.ty * b.r * 0.5, b.y + b.tx * b.r * 0.5);
      g.rotate(a);
      g.strokeStyle = "#5c0610";
      g.lineWidth = 9;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(13, 0);
      g.stroke();
      g.strokeStyle = "#1fa56b";
      g.lineWidth = 6.4;
      g.stroke();
      g.strokeStyle = "#ffd34d";
      g.lineWidth = 2.4;
      for (const d of [-0.75, -0.1, 0.6]) {
        g.beginPath();
        g.moveTo(14, 0);
        g.quadraticCurveTo(
          14 + 8 * Math.cos(d),
          9 * Math.sin(d),
          14 + 11 * Math.cos(d + 0.25),
          11 * Math.sin(d + 0.25),
        );
        g.stroke();
      }
      g.restore();
    }
    const q = B[m - 1];
    g.fillStyle = "#ff7a1c";
    for (const d of [-0.7, 0, 0.7]) {
      g.save();
      g.translate(q.x, q.y);
      g.rotate(Math.atan2(q.ty, q.tx) + d + Math.sin(t / 8) * 0.2);
      g.beginPath();
      g.moveTo(-3, -3);
      g.quadraticCurveTo(10, -6, 19, 0);
      g.quadraticCurveTo(10, 5, -3, 3);
      g.fill();
      g.restore();
    }
    /* head */
    const b = B[0];
    g.save();
    g.translate(b.x, b.y);
    g.rotate(Math.atan2(-b.ty, -b.tx));
    if (-b.tx < 0) g.scale(1, -1);
    g.scale(1.4, 1.4);
    g.fillStyle = "#ff7a1c";
    g.strokeStyle = "#5c0610";
    g.lineWidth = 1.2;
    for (let k = 0; k < 7; k++) {
      const a = 2 + k * 0.38,
        r = 25 + Math.sin(t / 6 + k) * 2.4;
      g.beginPath();
      g.moveTo(-1 + Math.cos(a - 0.3) * 9, Math.sin(a - 0.3) * 9);
      g.quadraticCurveTo(Math.cos(a - 0.1) * 17, Math.sin(a - 0.1) * 17, Math.cos(a) * r - 3, Math.sin(a) * r);
      g.quadraticCurveTo(
        Math.cos(a + 0.2) * 14,
        Math.sin(a + 0.2) * 14,
        -1 + Math.cos(a + 0.3) * 9,
        Math.sin(a + 0.3) * 9,
      );
      g.fill();
      g.stroke();
    }
    g.strokeStyle = "#5c0610";
    g.lineWidth = 5.4;
    g.lineCap = "round";
    const horn = () => {
      g.beginPath();
      g.moveTo(-1, -9);
      g.quadraticCurveTo(-7, -21, -19, -23);
      g.moveTo(-8, -18);
      g.lineTo(-9, -27);
      g.stroke();
    };
    horn();
    g.strokeStyle = "#ffe3a0";
    g.lineWidth = 3;
    horn();
    g.fillStyle = "#1fa56b";
    g.strokeStyle = "#5c0610";
    g.lineWidth = 1.5;
    g.fill(new Path2D("M-8 4L6 6L25 13C21 18 8 18-4 13Z"));
    g.stroke(new Path2D("M-8 4L6 6L25 13C21 18 8 18-4 13Z"));
    g.fillStyle = "#8e0a16";
    g.fill(new Path2D("M4 5L27 4L23 12Z"));
    const hd = new Path2D("M-11 5C-14-9-3-16 8-12C13-10 16-6 22-7C29-9 34-4 32 2C30 6 22 5 6 7Z");
    g.fillStyle = "#2fc07f";
    g.fill(hd);
    g.stroke(hd);
    g.fillStyle = "#fff";
    for (const x of [12, 18, 24]) {
      g.beginPath();
      g.moveTo(x, 4.5);
      g.lineTo(x + 4, 4);
      g.lineTo(x + 2, 9);
      g.fill();
    }
    g.fillStyle = "#fff";
    g.beginPath();
    g.ellipse(7, -6, 4.8, 4.2, 0, 0, TAU);
    g.fill();
    g.stroke();
    g.fillStyle = "#111";
    g.beginPath();
    g.arc(8.6, -5.6, 2, 0, TAU);
    g.fill();
    g.strokeStyle = "#ffd34d";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(1, -12);
    g.lineTo(13, -11);
    g.stroke();
    g.fillStyle = "#5c0610";
    g.beginPath();
    g.arc(28, -3, 1.5, 0, TAU);
    g.fill();
    g.strokeStyle = "#ffd34d";
    g.lineWidth = 1.7;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(29, 0);
      g.bezierCurveTo(38, s * 13, 24, s * 22 + Math.sin(t / 6) * 4, 40, s * 25 + Math.sin(t / 6 + 1) * 5);
      g.stroke();
    }
    g.restore();
    const px = b.x - b.tx * 62,
      py = b.y - b.ty * 62 + Math.sin(t / 9) * 2;
    g.fillStyle = rad(g, px, py, 2, 25, [
      [0, "rgba(255,240,170,.95)"],
      [1, "rgba(255,170,40,0)"],
    ]);
    g.fillRect(px - 26, py - 26, 52, 52);
    g.fillStyle = rad(g, px - 3, py - 3, 1, 10, [
      [0, "#fff"],
      [1, "#ffc23a"],
    ]);
    g.beginPath();
    g.arc(px, py, 8.5, 0, TAU);
    g.fill();
    g.fillStyle = "#ffe3a0";
    g.beginPath();
    g.roundRect(331, h * 0.6, 44, 82, 4);
    g.fill();
    fig(g, "shang", 353, h * 0.6 + 23, 36, "#b3121d");
    fig(g, "hai", 353, h * 0.6 + 60, 36, "#b3121d");
    lower(o, "shanghai");
  },
};
export default theme;
