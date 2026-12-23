import { TAU, rnd, kit, paint, trace, lin } from "../kit";
import { lower } from "../lower/index";

/* Singapore: the lion of the bay spouts the lap over the shophouses. */
const theme = {
  cls: "u-aslan",
  title: "<b>Singapore</b>Marina Bay Street Circuit",
  flat: 1,
  fit: 1,
  tilt: 1,
  box: [0.24, 0.175, 0.71, 0.235],
  ground: "#0a3d49",
  ink: "#fff3dc",
  full(o) {
    const K = kit(o, 360),
      { g, h, E, t } = K,
      hz = h * 0.462,
      B = h * 0.532;
    paint(K, "gece", (q) => {
      q.fillStyle = lin(q, 0, 0, 0, hz, [
        [0, "#160c40"],
        [0.45, "#5a2183"],
        [0.8, "#e0527f"],
        [1, "#ffae6b"],
      ]);
      q.fillRect(0, 0, 396, h);
      /* supertrees */
      for (const [x, s] of [
        [122, 60],
        [150, 80],
        [178, 56],
      ]) {
        const y = hz - s;
        q.strokeStyle = "#2c1050";
        q.lineCap = "round";
        for (let k = -4; k < 5; k++) {
          q.lineWidth = 1.6;
          q.beginPath();
          q.moveTo(x + k * 0.9, hz);
          q.quadraticCurveTo(x + k * 0.6, y + 14, x + k * 5.6, y - 2 - Math.abs(k) * 0.4);
          q.stroke();
        }
        q.lineWidth = 2.2;
        q.strokeStyle = "#ff8ad0";
        q.beginPath();
        q.moveTo(x - 23, y - 2);
        q.quadraticCurveTo(x, y + 5, x + 23, y - 2);
        q.stroke();
        q.fillStyle = "#7dffce";
        for (let k = 0; k < 12; k++) {
          q.beginPath();
          q.arc(x - 20 + rnd(k, x) * 40, y - 1 + rnd(k, x + 1) * 8, 1.2, 0, TAU);
          q.fill();
        }
      }
      /* three towers and the ship on top */
      q.fillStyle = "#24104c";
      for (const x of [232, 276, 320]) {
        q.beginPath();
        q.moveTo(x - 7, hz);
        q.quadraticCurveTo(x + 2, hz - 50, x + 3, hz - 92);
        q.lineTo(x + 24, hz - 92);
        q.lineTo(x + 27, hz);
        q.fill();
      }
      q.beginPath();
      q.moveTo(214, hz - 103);
      q.lineTo(372, hz - 103);
      q.quadraticCurveTo(360, hz - 91, 342, hz - 91);
      q.lineTo(228, hz - 91);
      q.fill();
      for (const x of [232, 276, 320])
        for (let a = 0; a < 4; a++)
          for (let b = 0; b < 15; b++)
            if (rnd(a * 17 + b, x) > 0.45) {
              q.fillStyle = "#ffd98a";
              q.fillRect(x + 6 + a * 4.6, hz - 86 + b * 5.6, 2.6, 2.2);
            }
      q.fillStyle = "#ffe9b0";
      for (let k = 0; k < 22; k++) q.fillRect(220 + k * 6.6, hz - 100, 2.4, 1.5);
      /* shophouses */
      const C = ["#f4a7b9", "#7fd1c2", "#ffd166", "#8ab6f0", "#f58f6c", "#b9e08c", "#d9a5e8"];
      for (let i = 0; i < 7; i++) {
        const x = 106 + i * 42,
          y = hz - 9 - 6 * (i % 3),
          w = 42;
        q.fillStyle = C[i];
        q.fillRect(x, y, w, B - y);
        q.fillStyle = "#fff7ea";
        q.fillRect(x, y, w, 3.4);
        q.beginPath();
        if (i % 2) {
          q.moveTo(x + 8, y);
          q.quadraticCurveTo(x + w / 2, y - 13, x + w - 8, y);
        } else {
          q.moveTo(x + 5, y);
          q.lineTo(x + w / 2, y - 9);
          q.lineTo(x + w - 5, y);
        }
        q.fill();
        for (let k = 0; k < 3; k++) {
          const a = x + 5 + k * 11.6;
          q.fillStyle = "#fff7ea";
          q.beginPath();
          q.roundRect(a - 1, y + 7, 10.4, 19, [5, 5, 0, 0]);
          q.fill();
          q.fillStyle = ["#1c6b70", "#a3283f", "#2b4c9b"][i % 3];
          q.fillRect(a + 0.4, y + 12, 3.5, 13);
          q.fillRect(a + 4.7, y + 12, 3.5, 13);
          q.fillStyle = "#ffe28a";
          q.beginPath();
          q.arc(a + 4.2, y + 11, 3, Math.PI, 0);
          q.fill();
        }
        q.fillStyle = "rgba(60,20,50,.55)";
        q.beginPath();
        q.roundRect(x + 5, B - 15, w - 10, 16, [8, 8, 0, 0]);
        q.fill();
        q.fillStyle = "#ffd98a";
        q.beginPath();
        q.roundRect(x + 13, B - 12, w - 26, 13, [5, 5, 0, 0]);
        q.fill();
      }
      /* tile band and tiled wall */
      q.fillStyle = "#0a3d49";
      q.fillRect(0, B, 396, h);
      const tile = (x, y, s, al) => {
        q.save();
        q.globalAlpha = al;
        q.translate(x + s / 2, y + s / 2);
        q.fillStyle = "#fff3dc";
        q.fillRect(-s / 2, -s / 2, s, s);
        q.fillStyle = "#17818a";
        for (let k = 0; k < 4; k++) {
          q.rotate(Math.PI / 2);
          q.beginPath();
          q.moveTo(-s / 2, -s / 2);
          q.lineTo(-s * 0.16, -s / 2);
          q.quadraticCurveTo(-s * 0.18, -s * 0.18, -s / 2, -s * 0.16);
          q.fill();
        }
        q.fillStyle = "#e0527f";
        for (let k = 0; k < 8; k++) {
          q.rotate(TAU / 8);
          q.beginPath();
          q.ellipse(0, -s * 0.2, s * 0.075, s * 0.15, 0, 0, TAU);
          q.fill();
        }
        q.fillStyle = "#ffd166";
        q.beginPath();
        q.arc(0, 0, s * 0.1, 0, TAU);
        q.fill();
        q.restore();
      };
      for (let y = B + 22; y < h; y += 44) for (let x = 0; x < 396; x += 44) tile(x, y, 43, 0.1);
      for (let x = 0; x < 396; x += 22) tile(x, B, 22, 1);
    });
    /* water */
    const mx = 16,
      my = hz - 86,
      S = 1.06,
      jx = mx + 80 * S,
      jy = my + 41 * S;
    let j = 0,
      bd = 1e9;
    E.forEach((e, i) => {
      const d = (e.x - jx - 22) ** 2 + (e.y - jy + 44) ** 2;
      if (d < bd) {
        bd = d;
        j = i;
      }
    });
    const a = E[j],
      jet = (w, c, ds) => {
        g.save();
        g.strokeStyle = c;
        g.lineWidth = w;
        g.lineCap = "round";
        if (ds) {
          g.setLineDash(ds);
          g.lineDashOffset = -t * 3;
        }
        g.beginPath();
        g.moveTo(jx, jy);
        g.quadraticCurveTo(jx + 24, jy - 26, a.x, a.y);
        g.stroke();
        g.restore();
      },
      lap = (w, c, ds) => {
        g.save();
        g.strokeStyle = c;
        g.lineWidth = w;
        g.lineJoin = g.lineCap = "round";
        if (ds) {
          g.setLineDash(ds);
          g.lineDashOffset = -t * 3;
        }
        trace(g, E);
        g.stroke();
        g.restore();
      };
    for (const [w, c, d] of [
      [28, "rgba(120,225,255,.16)"],
      [17.5, "#0f6fb5"],
      [13, "#36bdf2"],
      [7, "#b9f0ff"],
      [2.6, "#fff", [16, 11, 5, 14]],
    ]) {
      jet(w * 0.9, c, d);
      lap(w, c, d);
    }
    for (let i = 0; i < 70; i++) {
      const e = E[Math.floor(rnd(i, 1) * 360)],
        z = (rnd(i, 2) + t / 45) % 1,
        s = rnd(i, 3) > 0.5 ? 1 : -1,
        x = e.x - e.ty * s * (8 + z * 9),
        y = e.y + e.tx * s * (8 + z * 9) + z * z * 22;
      g.fillStyle = `rgba(200,243,255,${0.9 * (1 - z)})`;
      g.beginPath();
      g.arc(x, y, 1 + 1.7 * rnd(i, 4), 0, TAU);
      g.fill();
    }
    /* the lion with a fish's tail */
    g.save();
    g.translate(mx, my);
    g.scale(S, S);
    const ln = "#5c5470",
      body = new Path2D("M20 128C4 104 12 80 24 60L62 58C74 82 66 108 56 128Z"),
      tail = new Path2D("M20 118C-8 116-20 96-13 76C-8 84-2 88 5 88C2 80 4 74 9 70C12 84 17 94 24 98Z");
    g.lineWidth = 1.8;
    g.strokeStyle = ln;
    g.lineJoin = "round";
    g.fillStyle = "#efe9f6";
    g.fill(tail);
    g.stroke(tail);
    g.fill(body);
    g.stroke(body);
    g.save();
    g.clip(body);
    g.strokeStyle = "#a79fc0";
    g.lineWidth = 1.1;
    for (let r = 0; r < 10; r++)
      for (let i = 0; i < 9; i++) {
        g.beginPath();
        g.arc(4 + i * 9 + (r % 2) * 4.5, 64 + r * 7.4, 4.6, 0, Math.PI);
        g.stroke();
      }
    g.fillStyle = "rgba(90,60,140,.22)";
    g.beginPath();
    g.moveTo(8, 56);
    g.quadraticCurveTo(4, 100, 30, 130);
    g.lineTo(-10, 130);
    g.fill();
    g.restore();
    for (let k = 0; k < 13; k++) {
      const w = 1.25 + k * 0.31,
        x = 38 + Math.cos(w) * 27,
        y = 34 + Math.sin(w) * 27;
      g.fillStyle = "#fbf8ff";
      g.beginPath();
      g.arc(x, y, 9.5, 0, TAU);
      g.fill();
      g.stroke();
      g.strokeStyle = "#a79fc0";
      g.beginPath();
      g.arc(x, y, 5, w, w + 4);
      g.stroke();
      g.strokeStyle = ln;
    }
    for (let k = 0; k < 8; k++) {
      const w = 1.5 + k * 0.45,
        x = 40 + Math.cos(w) * 17,
        y = 35 + Math.sin(w) * 17;
      g.fillStyle = "#efe9f6";
      g.beginPath();
      g.arc(x, y, 7.5, 0, TAU);
      g.fill();
      g.stroke();
    }
    g.fillStyle = "#fbf8ff";
    const face = new Path2D(
      "M34 22C40 10 58 10 64 20C70 23 78 26 80 32C80 36 76 38 70 38L60 41L66 47C74 46 76 50 72 54C64 60 46 58 40 50C32 42 30 32 34 22Z",
    );
    g.fill(face);
    g.stroke(face);
    g.fillStyle = "#8a2b5b";
    g.fill(new Path2D("M61 41L71 38.5C76 40 76 45 72 47L66 47Z"));
    g.fillStyle = "#5c5470";
    g.beginPath();
    g.ellipse(77, 28.6, 3.4, 2.6, 0.4, 0, TAU);
    g.fill();
    g.beginPath();
    g.ellipse(58, 25, 3, 2.4, 0.2, 0, TAU);
    g.fill();
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(50, 19.5);
    g.quadraticCurveTo(57, 15, 64, 21);
    g.stroke();
    g.lineWidth = 1.6;
    g.fillStyle = "#efe9f6";
    g.beginPath();
    g.ellipse(38, 16, 5.6, 7.4, -0.5, 0, TAU);
    g.fill();
    g.stroke();
    g.restore();
    /* waves at its feet */
    for (let r = 0; r < 3; r++) {
      g.fillStyle = ["#36bdf2", "#1488c9", "#0f6fb5"][r];
      g.beginPath();
      g.moveTo(0, B);
      for (let x = 0; x <= 108; x += 3)
        g.lineTo(x, B - 22 + r * 7.5 + 3.4 * Math.sin(x / 7 + r * 2 + t / 9) * (1 - x / 170));
      g.lineTo(108 - r * 4, B);
      g.fill();
    }
    g.fillStyle = "rgba(255,255,255,.0)";
    lower(o, "marina_bay");
  },
};
export default theme;
