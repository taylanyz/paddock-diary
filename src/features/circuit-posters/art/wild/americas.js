import { TAU, rnd, kit, paint, trace, lin, rad } from "../kit";
import { lower } from "../lower/index";

/* Austin: live music capital. The lap is a guitar cable over the bat bridge. */
const theme = {
  cls: "u-gitar",
  title: "<b>Austin</b>Circuit of the Americas",
  flat: 1,
  fit: 1,
  tilt: 1,
  box: [0.1, 0.18, 0.82, 0.235],
  ground: "#f3dfb4",
  ink: "#3a1430",
  full(o) {
    const K = kit(o, 420),
      { g, h, E, t } = K,
      wl = h * 0.462,
      B = h * 0.533;
    paint(K, "aksam", (q) => {
      q.fillStyle = lin(q, 0, 0, 0, wl, [
        [0, "#2a1654"],
        [0.35, "#8d2f6e"],
        [0.7, "#f0653f"],
        [1, "#ffc05a"],
      ]);
      q.fillRect(0, 0, 396, h);
      q.fillStyle = rad(q, 292, wl - 10, 8, 120, [
        [0, "rgba(255,245,190,.95)"],
        [0.3, "rgba(255,215,110,.6)"],
        [1, "rgba(255,190,80,0)"],
      ]);
      q.fillRect(160, wl - 130, 240, 140);
      /* skyline with the pink-granite capitol */
      q.fillStyle = "#6d2159";
      for (const [x, w, s] of [
        [0, 26, 40],
        [28, 20, 58],
        [50, 24, 34],
        [164, 20, 52],
        [186, 26, 72],
        [214, 18, 44],
        [234, 24, 60],
        [262, 20, 36],
        [330, 24, 54],
        [356, 18, 38],
        [376, 22, 62],
      ])
        q.fillRect(x, wl - 14 - s, w, s + 14);
      q.beginPath();
      q.moveTo(196, wl - 86);
      q.lineTo(199, wl - 100);
      q.lineTo(202, wl - 86);
      q.fill();
      q.fillStyle = "#4a1547";
      const c = 112;
      q.fillRect(c - 40, wl - 32, 80, 32);
      q.fillRect(c - 17, wl - 46, 34, 16);
      q.fillRect(c - 13, wl - 58, 26, 14);
      q.beginPath();
      q.ellipse(c, wl - 57, 13.5, 19, 0, Math.PI, 0);
      q.fill();
      q.fillRect(c - 3.4, wl - 85, 6.8, 11);
      q.fillRect(c - 0.8, wl - 95, 1.6, 11);
      q.fillStyle = "#ffd98a";
      for (let k = 0; k < 9; k++) q.fillRect(c - 36 + k * 8.6, wl - 24, 3, 7);
      /* bridge and river */
      q.fillStyle = "#2e0f38";
      q.fillRect(0, wl - 13, 396, 8);
      for (let x = -20; x < 410; x += 62) {
        q.fillRect(x, wl - 8, 9, 16);
        q.beginPath();
        q.moveTo(x + 9, wl - 6);
        q.lineTo(x + 62, wl - 6);
        q.lineTo(x + 62, wl + 6);
        q.quadraticCurveTo(x + 35, wl - 13, x + 9, wl + 6);
        q.fill();
      }
      q.globalCompositeOperation = "destination-over";
      q.globalCompositeOperation = "source-over";
      q.fillStyle = lin(q, 0, wl + 4, 0, B, [
        [0, "#b3405a"],
        [1, "#3a1549"],
      ]);
      q.fillRect(0, wl + 5, 396, B - wl);
      for (let i = 0; i < 50; i++) {
        q.fillStyle = "rgba(255,205,120,.4)";
        q.fillRect(rnd(i, 1) * 396, wl + 7 + rnd(i, 2) * 30, 8 + 22 * rnd(i, 3), 1.2);
      }
      q.fillStyle = "#f3dfb4";
      q.fillRect(0, B, 396, h);
      q.fillStyle = "#b5341f";
      q.fillRect(0, B, 396, 6);
      q.fillStyle = "#1f3f7a";
      q.fillRect(0, B + 6, 396, 3);
    });
    /* bats pour out from under the bridge */
    for (let i = 0; i < 64; i++) {
      const z = (rnd(i, 1) + t / 190) % 1,
        x = 36 + z * 330 + Math.sin(z * 9 + i) * 12,
        y = wl - 8 - Math.sin(z * 2.1) * 125 * (0.72 + 0.4 * rnd(i, 2)) + Math.sin(i * 3 + t / 7) * 4,
        s = 2.4 + 3.6 * z,
        f = Math.sin(t / 1.6 + i * 2) * 0.5;
      if ((x < 150 && y < 100) || x - 278 > y) continue;
      g.save();
      g.translate(x, y);
      g.scale(s / 5, s / 5);
      g.fillStyle = "#22092c";
      g.fill(
        new Path2D(
          `M0-2L1.6-4L2 0C5 ${-5 - f * 4} 9 ${-5 - f * 6} 13 ${-1 - f * 7}C10-1 9 1 8 3C6 1 4 2 0 5C-4 2-6 1-8 3C-9 1-10-1-13 ${-1 - f * 7}C-9 ${-5 - f * 6}-5 ${-5 - f * 4}-2 0L-1.6-4Z`,
        ),
      );
      g.restore();
    }
    /* cable */
    let j = 0;
    E.forEach((e, i) => {
      if (Math.hypot(e.x - 352, e.y - wl + 30) < Math.hypot(E[j].x - 352, E[j].y - wl + 30)) j = i;
    });
    const a = E[j],
      cord = (w, col, ds) => {
        g.save();
        g.strokeStyle = col;
        g.lineWidth = w;
        g.lineCap = g.lineJoin = "round";
        if (ds) g.setLineDash(ds);
        trace(g, E);
        g.stroke();
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.bezierCurveTo(a.x + 44, a.y + 34, 398, wl - 34, 372, wl + 8);
        g.stroke();
        g.restore();
      };
    g.save();
    g.translate(3, 6);
    cord(14, "rgba(40,8,40,.35)");
    g.restore();
    cord(15, "#2a0d2c");
    cord(11, "#ffd24a");
    cord(11, "#d8541f", [2, 10]);
    cord(2, "rgba(255,255,235,.75)", [12, 9]);
    if (t)
      for (let n = 0; n < 3; n++)
        for (let k = 0; k < 16; k++) {
          const e = E[(((Math.floor(t * 2.2) + n * 140 - k) % 420) + 420) % 420];
          g.fillStyle = `rgba(255,255,255,${0.85 * (1 - k / 16)})`;
          g.beginPath();
          g.arc(e.x, e.y, 6.4 * (1 - k / 22), 0, TAU);
          g.fill();
        }
    /* guitar, hat on the headstock */
    g.save();
    g.translate(300, B - 23);
    g.rotate(-0.045);
    const bd = new Path2D(
      "M74-6C78-34 48-44 28-32C12-22-2-22-18-30C-42-40-64-24-62 0C-64 24-42 40-18 30C-2 22 12 22 28 32C48 44 78 34 74 6Z",
    );
    g.fillStyle = "rgba(30,5,30,.4)";
    g.save();
    g.translate(3, 6);
    g.fill(bd);
    g.restore();
    g.fillStyle = rad(g, 6, 0, 6, 82, [
      [0, "#f7b04a"],
      [0.6, "#d8641f"],
      [1, "#6d1f10"],
    ]);
    g.fill(bd);
    g.strokeStyle = "#fbe6b8";
    g.lineWidth = 2.4;
    g.stroke(bd);
    g.fillStyle = "#2a0d1c";
    g.beginPath();
    g.arc(-6, 0, 13, 0, TAU);
    g.fill();
    g.strokeStyle = "#fbe6b8";
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(-6, 0, 15.4, 0, TAU);
    g.stroke();
    g.fillStyle = "#2a0d1c";
    g.fillRect(34, -11, 8, 22);
    g.fillStyle = "#4a1f14";
    g.fillRect(-222, -5.4, 214, 10.8);
    g.fillStyle = "#e8cf9a";
    for (let k = 0; k < 15; k++) g.fillRect(-208 + k * (13.8 - k * 0.12), -5.4, 1.3, 10.8);
    g.fillStyle = "#fff";
    for (const k of [2, 4, 6, 8, 11]) {
      g.beginPath();
      g.arc(-201 + k * 13.2, 0, 1.6, 0, TAU);
      g.fill();
    }
    g.fillStyle = "#6d1f10";
    g.beginPath();
    g.moveTo(-220, -7);
    g.lineTo(-254, -10);
    g.lineTo(-258, 8);
    g.lineTo(-220, 7);
    g.fill();
    g.strokeStyle = "#fff6dc";
    for (let k = 0; k < 6; k++) {
      const y = -4 + k * 1.6;
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(-224, y);
      for (let x = -210; x <= 38; x += 8)
        g.lineTo(
          x,
          y + (t ? Math.sin(t * 1.7 + k) * Math.sin(((x + 224) / 262) * Math.PI) * 1.5 * (x % 16 ? 1 : -1) : 0),
        );
      g.stroke();
    }
    g.translate(-240, -9);
    g.rotate(-0.12);
    g.fillStyle = "#2a0d1c";
    g.fill(
      new Path2D(
        "M-34-1C-26 7 26 7 34-1C28 1 20 0 17-2C16-14 13-25 6-24C2-23-2-23-6-24C-13-25-16-14-17-2C-20 0-28 1-34-1Z",
      ),
    );
    g.fillStyle = "#ffd24a";
    g.fillRect(-17, -6, 34, 3);
    g.restore();
    /* lone star */
    const st = (x, y, r, c) => {
      g.fillStyle = c;
      g.beginPath();
      for (let k = 0; k < 10; k++) {
        const w = -Math.PI / 2 + (k * Math.PI) / 5,
          q = k % 2 ? r * 0.4 : r;
        g.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q);
      }
      g.fill();
    };
    st(214, 48, 21 + (t ? Math.sin(t / 9) * 1.4 : 0), "#fff3d0");
    lower(o, "americas");
  },
};
export default theme;
