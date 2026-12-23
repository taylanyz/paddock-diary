import { sunDisc } from "../engine";
import { TAU, rnd, kit, rope } from "../kit";
import { lower } from "../lower/index";

/* Spa: a comic page; the sun shines in one panel while it pours in the next. */
const theme = {
  cls: "u-cizgi",
  title: "<b>Spa</b><span>Francorchamps</span>",
  flat: 1,
  tilt: 0.86,
  box: [0.1, 0.21, 0.8, 0.34],
  ground: "#ffd23f",
  ink: "#111",
  full(o) {
    const K = kit(o, 360),
      { g, h, E, t } = K,
      y0 = 106,
      y1 = h * 0.572,
      m = 9;
    g.fillStyle = "#fffdf5";
    g.fillRect(0, 0, 396, h);
    const top = new Path2D(`M${m} ${m}H${396 - m}V${y0 - 5}H${m}Z`),
      L = new Path2D(`M${m} ${y0 + 4}H232L166 ${y1}H${m}Z`),
      R = new Path2D(`M241 ${y0 + 4}H${396 - m}V${y1}H175Z`),
      box = (p, f) => {
        g.save();
        g.clip(p);
        f();
        g.restore();
        g.strokeStyle = "#111";
        g.lineWidth = 3.4;
        g.lineJoin = "miter";
        g.stroke(p);
      };
    const dots = (col, x0, ya, x1, yb, f) => {
      g.fillStyle = col;
      for (let y = ya, j = 0; y < yb; y += 7, j++)
        for (let x = x0 + (j % 2) * 3.5; x < x1; x += 7) {
          const r = f(x, y);
          if (r > 0.3) {
            g.beginPath();
            g.arc(x, y, r, 0, TAU);
            g.fill();
          }
        }
    };
    const trees = (ya, col, lnw, sd, n, x0, x1) => {
      for (let i = 0; i < n; i++) {
        const x = x0 + ((x1 - x0) * (i + rnd(i, sd) * 0.8)) / n,
          s = 11 + 8 * rnd(i, sd + 1);
        g.fillStyle = col;
        g.strokeStyle = "#111";
        g.lineWidth = lnw;
        g.beginPath();
        g.moveTo(x - s * 0.7, ya);
        g.lineTo(x, ya - s * 2.1);
        g.lineTo(x + s * 0.7, ya);
        g.closePath();
        g.fill();
        g.stroke();
      }
    };
    const hills = (ya, c1) => {
      g.strokeStyle = "#111";
      g.lineWidth = 2;
      g.fillStyle = c1;
      g.beginPath();
      g.moveTo(-10, ya);
      g.bezierCurveTo(90, ya - 34, 140, ya + 4, 230, ya - 20);
      g.bezierCurveTo(300, ya - 38, 360, ya - 8, 410, ya - 22);
      g.lineTo(410, 700);
      g.lineTo(-10, 700);
      g.fill();
      g.stroke();
    };
    const road = (c1, c2, c3) => {
      rope(g, E, 20, "#111");
      rope(g, E, 15.5, c2);
      rope(g, E, 15.5, c3, [7, 15]);
      rope(g, E, 11, c1);
    };
    box(top, () => {
      g.fillStyle = "#4fb7f0";
      g.fillRect(0, 0, 396, 120);
      dots("#bfe6ff", 0, 40, 396, 110, (x, y) => (y - 40) / 24);
      g.fillStyle = "#fff";
      g.strokeStyle = "#111";
      g.lineWidth = 2;
      for (const [x, y, s] of [
        [196, 44, 1],
        [238, 82, 0.8],
      ]) {
        g.beginPath();
        g.arc(x - 14 * s, y, 9 * s, Math.PI * 0.5, Math.PI * 1.5);
        g.arc(x, y - 9 * s, 12 * s, Math.PI, 0);
        g.arc(x + 15 * s, y, 9 * s, -Math.PI * 0.5, Math.PI * 0.5);
        g.closePath();
        g.fill();
        g.stroke();
      }
    });
    box(L, () => {
      g.fillStyle = "#ffe066";
      g.fillRect(0, y0, 396, h);
      dots("#ffb100", 0, y0, 240, h * 0.34, (x, y) => 2.9 - Math.hypot(x - 46, y - y0 - 38) / 46);
      sunDisc(g, 48, y0 + 40, 16, false);
      hills(h * 0.335, "#5fc25a");
      dots("#3f9a45", 0, h * 0.36, 240, y1, (x, y) => (y - h * 0.36) / 75);
      trees(h * 0.335, "#2f8a3f", 1.8, 4, 9, 0, 240);
      road("#6c7078", "#fff", "#e8322b");
    });
    box(R, () => {
      g.fillStyle = "#3c5a8c";
      g.fillRect(150, y0, 250, h);
      dots("#223a66", 160, y0, 396, h * 0.36, (x, y) => 3 - (y - y0) / 40);
      hills(h * 0.335, "#2d6a5a");
      dots("#1d4a42", 160, h * 0.36, 396, y1, (x, y) => (y - h * 0.36) / 75);
      trees(h * 0.335, "#1c4a3a", 1.8, 8, 10, 190, 396);
      road("#38557f", "#cfd8e6", "#b3262a");
      rope(g, E, 3, "rgba(190,225,255,.85)", [12, 20]);
      g.fillStyle = "#5d6b86";
      g.strokeStyle = "#111";
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(236, y0 + 34);
      g.arc(262, y0 + 24, 17, Math.PI * 0.7, Math.PI * 1.7);
      g.arc(296, y0 + 12, 21, Math.PI * 1.1, Math.PI * 1.9);
      g.arc(334, y0 + 22, 17, Math.PI * 1.3, Math.PI * 0.4);
      g.closePath();
      g.fill();
      g.stroke();
      g.strokeStyle = "#dff0ff";
      g.lineWidth = 1.7;
      for (let i = 0; i < 70; i++) {
        const y = y0 + ((rnd(i, 1) * 300 + t * 6) % (y1 - y0 + 20)),
          x = 165 + rnd(i, 2) * 240 - (y - y0) * 0.18;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - 3.4, y + 15);
        g.stroke();
      }
      if (t && t % 95 < 7) {
        g.fillStyle = "rgba(255,255,255,.75)";
        g.fillRect(0, 0, 396, h);
      }
      g.fillStyle = "#ffe23f";
      g.strokeStyle = "#111";
      const z = new Path2D("M0 0L16 0L8 17L19 17L-7 47L0 25L-10 25Z");
      g.save();
      g.translate(338, y0 + 38);
      g.fill(z);
      g.stroke(z);
      g.restore();
    });
    const say = (x, y, w, s, tx, ty) => {
      g.font = '400 15px "U Cizgi"';
      w = g.measureText(s).width / 2 + 15;
      g.fillStyle = "#fff";
      g.strokeStyle = "#111";
      g.lineWidth = 2.4;
      g.beginPath();
      g.ellipse(x, y, w, 17, 0, 0, TAU);
      g.stroke();
      g.beginPath();
      g.moveTo(x - 7, y + 11);
      g.lineTo(tx, ty);
      g.lineTo(x + 9, y + 10);
      g.fill();
      g.stroke();
      g.beginPath();
      g.ellipse(x, y, w - 1.2, 15.8, 0, 0, TAU);
      g.fill();
      g.fillStyle = "#111";
      g.font = '400 15px "U Cizgi"';
      g.textAlign = "center";
      g.fillText(s, x, y + 5);
    };
    say(98, h * 0.325 - 14, 50, "Hava günlük güneşlik!", 96, h * 0.4);
    g.save();
    g.restore();
    say(300, h * 0.535, 56, "Sırılsıklam oldum!", 330, h * 0.47);
    const bx = 82,
      by = h * 0.535;
    g.save();
    g.translate(bx, by);
    g.rotate(-0.11);
    g.fillStyle = "#e8322b";
    g.strokeStyle = "#111";
    g.lineWidth = 2.6;
    g.beginPath();
    for (let i = 0; i < 26; i++) {
      const a = (i * TAU) / 26,
        r = i % 2 ? 1 : 0.76;
      g.lineTo(Math.cos(a) * 74 * r, Math.sin(a) * 33 * r);
    }
    g.closePath();
    g.fill();
    g.stroke();
    g.font = '400 27px "U Cizgi"';
    g.textAlign = "center";
    g.lineWidth = 5;
    g.lineJoin = "round";
    g.strokeText("VRUUUM!", 0, 9);
    g.fillStyle = "#ffe23f";
    g.fillText("VRUUUM!", 0, 9);
    g.restore();
    g.fillStyle = "#ffd23f";
    g.fillRect(m, y1 + 9, 396 - m * 2, h - y1 - 18);
    g.save();
    g.beginPath();
    g.rect(m, y1 + 9, 396 - m * 2, h - y1 - 18);
    g.clip();
    g.fillStyle = "rgba(255,255,255,.5)";
    for (let i = 0; i < 20; i++) {
      g.beginPath();
      g.moveTo(198, h * 0.86);
      g.arc(198, h * 0.86, 420, (i * TAU) / 20, (i * TAU) / 20 + 0.15);
      g.fill();
    }
    g.restore();
    g.strokeStyle = "#111";
    g.lineWidth = 3.4;
    g.strokeRect(m, y1 + 9, 396 - m * 2, h - y1 - 18);
    lower(o, "spa");
  },
};
export default theme;
