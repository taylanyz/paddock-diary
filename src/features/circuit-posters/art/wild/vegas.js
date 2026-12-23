import { rgb, mix, css } from "../engine";
import { TAU, rnd, kit, rope, lin, rad, fig, smooth } from "../kit";
import { lower } from "../lower/index";

/* Las Vegas: slot machine on the Strip, among chips and dice. */
const theme = {
  cls: "u-slot",
  title: "<b>Las Vegas</b>Strip Circuit",
  flat: 1,
  fit: 1,
  tilt: 1,
  box: [0.165, 0.28, 0.585, 0.2],
  ground: "#12062e",
  ink: "#fff",
  full(o) {
    const K = kit(o, 360),
      { g, h, E, t } = K,
      X = 26,
      Y = h * 0.205,
      W = 318,
      H = h * 0.312,
      T = t % 250,
      win = t && T > 150,
      rx = X + 22,
      ry = Y + 38,
      rw = 274,
      rh = H - 62;
    g.fillStyle = lin(g, 0, 0, 0, h, [
      [0, "#0a0322"],
      [0.28, "#54107a"],
      [0.5, "#3a0b63"],
      [1, "#12062e"],
    ]);
    g.fillRect(0, 0, 396, h);
    const gl = (x, y, r, c) => {
        g.fillStyle = rad(g, x, y, 1, r, [
          [0, c],
          [1, "rgba(0,0,0,0)"],
        ]);
        g.fillRect(x - r, y - r, 2 * r, 2 * r);
      },
      b0 = Y + 8;
    gl(200, b0 - 20, 190, "rgba(255,60,170,.4)");
    /* the Strip: pyramid with its beam, half-size tower, needle, big wheel, glowing sphere */
    g.fillStyle = lin(g, 0, 0, 0, b0 - 44, [
      [0, "rgba(255,250,200,0)"],
      [1, "rgba(255,250,200,.6)"],
    ]);
    g.beginPath();
    g.moveTo(134, 0);
    g.lineTo(152, 0);
    g.lineTo(144.5, b0 - 44);
    g.lineTo(141.5, b0 - 44);
    g.fill();
    g.fillStyle = "#1b0a3c";
    g.strokeStyle = "#ffc23a";
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(108, b0);
    g.lineTo(143, b0 - 46);
    g.lineTo(178, b0);
    g.closePath();
    g.fill();
    g.stroke();
    for (let k = 1; k < 4; k++) {
      g.beginPath();
      g.moveTo(143 - 9 * k, b0 - 46 + 12 * k);
      g.lineTo(143 + 9 * k, b0 - 46 + 12 * k);
      g.stroke();
    }
    g.strokeStyle = "#ffd98a";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(180, b0);
    g.quadraticCurveTo(195, b0 - 34, 197, b0 - 84);
    g.quadraticCurveTo(199, b0 - 34, 214, b0);
    g.moveTo(186, b0 - 17);
    g.lineTo(208, b0 - 17);
    g.moveTo(191, b0 - 42);
    g.lineTo(203, b0 - 42);
    g.moveTo(197, b0 - 84);
    g.lineTo(197, b0 - 94);
    g.stroke();
    g.lineWidth = 0.8;
    for (let k = 0; k < 7; k++) {
      const y = b0 - 20 - k * 9,
        w = 9.5 - k * 1.2;
      g.beginPath();
      g.moveTo(197 - w, y);
      g.lineTo(197 + w * 0.85, y - 9);
      g.moveTo(197 + w, y);
      g.lineTo(197 - w * 0.85, y - 9);
      g.stroke();
    }
    g.fillStyle = "#ff7ad0";
    g.fillRect(224, b0 - 92, 4, 92);
    g.beginPath();
    g.moveTo(215, b0 - 104);
    g.lineTo(237, b0 - 104);
    g.lineTo(231, b0 - 91);
    g.lineTo(221, b0 - 91);
    g.fill();
    g.fillRect(225, b0 - 126, 2, 24);
    if (Math.floor(t / 8) % 2 === 0) {
      gl(226, b0 - 126, 9, "rgba(255,90,90,.95)");
    }
    const wx = 270,
      wy = b0 - 34;
    g.strokeStyle = "#5ee7ff";
    g.lineWidth = 1.8;
    g.beginPath();
    g.arc(wx, wy, 30, 0, TAU);
    g.stroke();
    g.lineWidth = 0.7;
    for (let k = 0; k < 14; k++) {
      const a = (k * TAU) / 14 + t / 60;
      g.beginPath();
      g.moveTo(wx, wy);
      g.lineTo(wx + 30 * Math.cos(a), wy + 30 * Math.sin(a));
      g.stroke();
      g.fillStyle = ["#ff2ea6", "#ffe25a", "#5ee7ff"][k % 3];
      g.beginPath();
      g.arc(wx + 30 * Math.cos(a), wy + 30 * Math.sin(a), 2.6, 0, TAU);
      g.fill();
    }
    const sx = 350,
      sy = b0 + 6;
    gl(sx, sy, 60, "rgba(90,160,255,.5)");
    g.save();
    g.beginPath();
    g.arc(sx, sy, 31, 0, TAU);
    g.clip();
    g.fillStyle = "#ffcf24";
    g.fillRect(sx - 32, sy - 32, 64, 64);
    const ex = Math.sin(t / 16) * 4;
    g.fillStyle = "#3a1a00";
    for (const s of [-1, 1]) {
      g.beginPath();
      g.ellipse(sx + s * 10 + ex, sy - 14, 3.2, 5.4, 0, 0, TAU);
      g.fill();
    }
    g.strokeStyle = "rgba(120,60,0,.28)";
    g.lineWidth = 0.8;
    for (let k = -3; k < 4; k++) {
      g.beginPath();
      g.ellipse(sx, sy, Math.abs(k) * 10 + 0.1, 31, 0, 0, TAU);
      g.stroke();
      g.beginPath();
      g.moveTo(sx - 31, sy + k * 9);
      g.lineTo(sx + 31, sy + k * 9);
      g.stroke();
    }
    g.restore();
    /* machine */
    const pull = t ? Math.max(0, 1 - T / 26) * Math.sin((Math.min(1, T / 8) * Math.PI) / 2) : 0,
      ly = Y + H * (0.34 + 0.46 * pull);
    g.fillStyle = "#8c92a8";
    g.fillRect(X + W - 2, Y + H * 0.62, 20, 15);
    g.strokeStyle = "#d9deec";
    g.lineWidth = 6;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(X + W + 15, Y + H * 0.65);
    g.lineTo(X + W + 19, ly);
    g.stroke();
    g.fillStyle = rad(g, X + W + 16, ly - 4, 1, 12, [
      [0, "#ff9d9d"],
      [1, "#d3122e"],
    ]);
    g.beginPath();
    g.arc(X + W + 19, ly, 11, 0, TAU);
    g.fill();
    g.fillStyle = "rgba(0,0,0,.45)";
    g.beginPath();
    g.roundRect(X + 3, Y + 8, W, H, 24);
    g.fill();
    g.fillStyle = lin(g, 0, Y, 0, Y + H, [
      [0, "#ffdd6b"],
      [0.3, "#d98d17"],
      [0.55, "#ffe79a"],
      [1, "#a8620c"],
    ]);
    g.beginPath();
    g.roundRect(X, Y, W, H, 24);
    g.fill();
    g.fillStyle = lin(g, 0, Y, 0, Y + H, [
      [0, "#e3173e"],
      [1, "#7f0a2b"],
    ]);
    g.beginPath();
    g.roundRect(X + 8, Y + 8, W - 16, H - 16, 18);
    g.fill();
    const bulbs = [];
    for (let x = X + 20; x <= X + W - 20; x += 19.8) bulbs.push([x, Y + 15], [x, Y + H - 14]);
    bulbs.forEach(([x, y], i) => {
      const on = win ? Math.floor(t / 4) % 2 === i % 2 : (Math.floor(i / 2) + Math.floor(t / 5)) % 3 === 0;
      if (on) gl(x, y, 10, "rgba(255,223,112,.8)");
      g.fillStyle = on ? "#fff7c2" : "#c98a2a";
      g.beginPath();
      g.arc(x, y, 3.6, 0, TAU);
      g.fill();
    });
    g.save();
    g.font = '400 15px "U Rye"';
    g.textAlign = "center";
    g.fillStyle = "#ffe79a";
    g.fillText(win ? "J A C K P O T" : "50 L A P S", X + W / 2, ry - 5);
    g.restore();
    g.fillStyle = "#1b0710";
    g.beginPath();
    g.roundRect(rx - 5, ry - 2, rw + 10, rh + 6, 8);
    g.fill();
    const w = rw / 3;
    for (let i = 0; i < 3; i++) {
      const x = rx + i * w,
        stop = 62 + 38 * i,
        off = t ? (6 * (1 - smooth(T / stop)) * 2 * rh) % (2 * rh) : 0;
      g.save();
      g.beginPath();
      g.rect(x + 1.5, ry + 1, w - 3, rh);
      g.clip();
      g.fillStyle = "#fffaf0";
      g.fillRect(x, ry, w, rh);
      for (const k of [-2, -1, 0, 1]) {
        const y = k * rh + off;
        if (y > rh || y < -rh) continue;
        if (k % 2 === 0) {
          g.save();
          g.translate(0, y);
          rope(g, E, 17, "#1b0710");
          rope(g, E, 12.5, "#e3173e");
          rope(g, E, 2.2, "#ffe79a");
          g.restore();
        } else {
          const cy = ry + y + rh / 2;
          if (i === 1) {
            g.font = '400 92px "U Rye"';
            g.textAlign = "center";
            g.fillStyle = "#e3173e";
            g.fillText("7", x + w / 2, cy + 32);
          } else fig(g, ["cherries", "", "bell"][i], x + w / 2, cy, 68, ["#c4122f", "", "#d98d17"][i]);
        }
      }
      g.fillStyle = lin(g, 0, ry, 0, ry + rh, [
        [0, "rgba(30,5,20,.5)"],
        [0.16, "rgba(30,5,20,0)"],
        [0.84, "rgba(30,5,20,0)"],
        [1, "rgba(30,5,20,.5)"],
      ]);
      g.fillRect(x, ry, w, rh + 2);
      g.restore();
    }
    /* chips and dice */
    const chip = (x, y, r, rot, sq, c, v) => {
        g.save();
        g.translate(x, y);
        g.rotate(rot);
        g.scale(1, sq);
        g.fillStyle = "rgba(0,0,0,.4)";
        g.beginPath();
        g.arc(2, 6, r, 0, TAU);
        g.fill();
        g.fillStyle = css(mix(rgb(c), [0, 0, 0], 0.4));
        g.beginPath();
        g.arc(0, 4.5, r, 0, TAU);
        g.fill();
        g.fillStyle = c;
        g.beginPath();
        g.arc(0, 0, r, 0, TAU);
        g.fill();
        g.fillStyle = "#fff";
        for (let k = 0; k < 6; k++) {
          g.beginPath();
          g.arc(0, 0, r, (k * TAU) / 6, (k * TAU) / 6 + 0.42);
          g.arc(0, 0, r * 0.76, (k * TAU) / 6 + 0.42, (k * TAU) / 6, true);
          g.fill();
        }
        g.strokeStyle = "rgba(255,255,255,.85)";
        g.lineWidth = 1.2;
        g.setLineDash([3, 2.4]);
        g.beginPath();
        g.arc(0, 0, r * 0.62, 0, TAU);
        g.stroke();
        g.setLineDash([]);
        g.fillStyle = "#fff";
        g.font = `400 ${r * 0.62}px "U Rye"`;
        g.textAlign = "center";
        g.fillText(v, 0, r * 0.23);
        g.restore();
      },
      f = (i) => (t ? Math.sin(t / 11 + i * 2) * 3 : 0);
    for (let k = 0; k < 4; k++)
      chip(30, Y + H + 3 - k * 7.5, 24, 0, 0.5, ["#111827", "#c4122f", "#0f7a4a", "#1f4fd8"][k], "");
    chip(30, Y + H - 27, 24, 0.2, 0.5, "#c4122f", "25");
    chip(13, h * 0.4 + f(1), 20, -0.5, 0.86, "#0f7a4a", "100");
    chip(383, h * 0.4 + f(2), 19, 0.6, 0.8, "#1f4fd8", "50");
    for (let k = 0; k < 3; k++) chip(366, Y + H + 4 - k * 7.5, 23, 0, 0.5, ["#0f7a4a", "#111827", "#7a1fa2"][k], "");
    chip(366, Y + H - 18.5, 23, -0.3, 0.5, "#7a1fa2", "500");
    const die = (x, y, s, rot, n) => {
      g.save();
      g.translate(x, y);
      g.rotate(rot + (t ? t / 40 : 0));
      g.fillStyle = "rgba(0,0,0,.4)";
      g.beginPath();
      g.roundRect(-s / 2 + 2, -s / 2 + 4, s, s, 4);
      g.fill();
      g.fillStyle = "#e3173e";
      g.beginPath();
      g.roundRect(-s / 2, -s / 2, s, s, 4);
      g.fill();
      g.fillStyle = "#fff";
      for (const [a, b] of n) {
        g.beginPath();
        g.arc(a * s * 0.27, b * s * 0.27, s * 0.09, 0, TAU);
        g.fill();
      }
      g.restore();
    };
    die(322, Y + H + 1, 23, 0.35, [
      [-1, -1],
      [1, 1],
      [0, 0],
      [1, -1],
      [-1, 1],
    ]);
    die(296, Y + H + 4, 20, -0.3, [
      [-1, -1],
      [1, 1],
    ]);
    /* the roadside welcome sign carries the title (the h2 stays in the page, transparent) */
    const c0 = h * 0.638,
      face = (d) => {
        const q = new Path2D();
        q.moveTo(8 + d * 1.7, c0);
        q.quadraticCurveTo(8 + d * 1.5, c0 - 9 + d * 0.3, 30 + d, c0 - 19 + d * 0.7);
        q.quadraticCurveTo(198, c0 - 88 + d * 2, 366 - d, c0 - 19 + d * 0.7);
        q.quadraticCurveTo(388 - d * 1.5, c0 - 9 + d * 0.3, 388 - d * 1.7, c0);
        q.quadraticCurveTo(388 - d * 1.5, c0 + 9 - d * 0.3, 366 - d, c0 + 19 - d * 0.7);
        q.quadraticCurveTo(198, c0 + 98 - d * 2, 30 + d, c0 + 19 - d * 0.7);
        q.quadraticCurveTo(8 + d * 1.5, c0 + 9 - d * 0.3, 8 + d * 1.7, c0);
        q.closePath();
        return q;
      };
    g.save();
    g.shadowColor = "rgba(255,190,70,.75)";
    g.shadowBlur = 26 * g.getTransform().a;
    g.fillStyle = "#f2a71b";
    g.fill(face(0));
    g.restore();
    g.strokeStyle = "#8a4a05";
    g.lineWidth = 1.4;
    g.stroke(face(0));
    g.fillStyle = rad(g, 198, c0, 20, 190, [
      [0, "#fffdf2"],
      [1, "#ffeeb4"],
    ]);
    g.fill(face(10));
    g.strokeStyle = "#c4122f";
    g.lineWidth = 1.2;
    g.stroke(face(12.5));
    const edge = [];
    for (let i = 0; i <= 22; i++) {
      const v = i / 22,
        x = (1 - v) ** 2 * 32 + 2 * v * (1 - v) * 198 + v * v * 364,
        d = 2 * v * (1 - v) * 64;
      edge.push([x, c0 - 15.5 - d], [x, c0 + 15.5 + d * 1.156]);
    }
    edge.push([19, c0], [377, c0]);
    edge.forEach(([x, y], i) => {
      const on = (Math.floor(i / 2) + Math.floor(t / 5)) % 3 === 0 || win;
      if (on) gl(x, y, 8, "rgba(255,240,170,.9)");
      g.fillStyle = on ? "#fffbe0" : "#ffd76a";
      g.beginPath();
      g.arc(x, y, 2.3, 0, TAU);
      g.fill();
    });
    g.save();
    g.textAlign = "center";
    [..."WELCOME"].forEach((ch, i) => {
      const x = 198 + (i - 3) * 31,
        y = c0 - 48 + (i - 3) ** 2 * 1.5;
      g.fillStyle = "#c4122f";
      g.beginPath();
      g.arc(x, y, 15, 0, TAU);
      g.fill();
      g.fillStyle = "#fff8dc";
      g.beginPath();
      g.arc(x, y, 12.6, 0, TAU);
      g.fill();
      g.fillStyle = "#e3173e";
      g.font = '800 20px "Barlow Condensed"';
      g.fillText(ch, x, y + 7);
    });
    g.fillStyle = "#1c56a8";
    g.font = '800 13px "Barlow Condensed"';
    g.fillText("TO", 122, c0 - 15);
    g.save();
    g.translate(206, c0 - 12);
    g.rotate(-0.05);
    g.font = '400 31px "T Neon"';
    g.fillText("Fabulous", 0, 0);
    g.restore();
    g.fillStyle = "#e3173e";
    g.font = '800 46px "Barlow Condensed"';
    g.letterSpacing = "3px";
    g.fillText("LAS VEGAS", 199.5, c0 + 23.5);
    g.fillStyle = "#1c56a8";
    g.font = '800 12px "Barlow Condensed"';
    g.letterSpacing = "3px";
    g.fillText("STRIP CIRCUIT", 199.5, c0 + 36.5);
    g.restore();
    if (win)
      for (let i = 0; i < 40; i++) {
        const z = (T - 150) * (1.6 + rnd(i, 2)),
          x = X + W / 2 + (rnd(i, 1) - 0.5) * z * 4.4,
          y = Y + H - 20 - z * 2.6 * rnd(i, 3) + z * z * 0.028;
        g.fillStyle = "#d98d17";
        g.beginPath();
        g.ellipse(x, y, 6.4 * Math.abs(Math.cos(t / 6 + i)) + 1, 6.4, 0, 0, TAU);
        g.fill();
        g.fillStyle = "#ffe79a";
        g.beginPath();
        g.ellipse(x, y, 4 * Math.abs(Math.cos(t / 6 + i)) + 0.5, 4.4, 0, 0, TAU);
        g.fill();
      }
    lower(o, "vegas");
  },
};
export default theme;
