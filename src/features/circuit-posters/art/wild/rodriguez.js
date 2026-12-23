import { TAU, rnd, layer, kit, paint, rope, rad } from "../kit";
import { lower } from "../lower/index";

/* Mexico City: carved stone rings grinding against each other around a turquoise track. */
const theme = {
  cls: "u-tas",
  title: "<b>Mexico City</b>Autódromo Hermanos Rodríguez",
  flat: 1,
  tilt: 1,
  box: [0.1, 0.21, 0.8, 0.27],
  ground: "#0f6e6a",
  ink: "#ffe9c4",
  full(o) {
    const K = kit(o, 360),
      { g, h, E, t } = K,
      cx = 198,
      cy = h * 0.338;
    paint(K, "zemin", (q) => {
      q.fillStyle = "#0f6e6a";
      q.fillRect(0, 0, 396, h);
      q.fillStyle = rad(q, cx, cy, 60, 320, [
        [0, "#ff9b3d"],
        [0.45, "#e2483a"],
        [0.8, "#a31c56"],
        [1, "#5c0f4c"],
      ]);
      q.fillRect(0, 0, 396, h * 0.56);
      q.fillStyle = "#4a1030";
      q.fillRect(0, h * 0.545, 396, h);
      for (let x = 0; x < 396; x += 33) {
        q.fillStyle = "#1fb5a7";
        q.beginPath();
        for (const [a, b] of [
          [0, 0],
          [33, 0],
          [33, 5],
          [27, 5],
          [27, 10],
          [21, 10],
          [21, 15],
          [12, 15],
          [12, 10],
          [6, 10],
          [6, 5],
          [0, 5],
        ])
          q.lineTo(x + a, h * 0.545 + b);
        q.fill();
      }
    });
    const ring = (key, r0, r1, ang, fn) => {
      const S = 2 * r1 + 12,
        d = g.getTransform().a,
        L = layer(o, key, Math.round(S * d), Math.round(S * d), (q) => {
          q.scale(d, d);
          q.translate(S / 2, S / 2);
          q.beginPath();
          q.arc(0, 0, r1, 0, TAU);
          q.arc(0, 0, r0, 0, TAU, true);
          q.save();
          q.clip("evenodd");
          q.fillStyle = "#c9a679";
          q.fillRect(-S, -S, 2 * S, 2 * S);
          for (let i = 0; i < r1 * 13; i++) {
            const a = rnd(i, r1) * TAU,
              r = Math.sqrt(rnd(i, r1 + 1)) * r1;
            q.fillStyle = rnd(i, 9) > 0.5 ? "rgba(80,45,25,.2)" : "rgba(255,240,210,.2)";
            q.fillRect(Math.cos(a) * r, Math.sin(a) * r, 1.8, 1.8);
          }
          fn(q);
          q.restore();
          q.lineWidth = 2.6;
          q.strokeStyle = "#5b3722";
          for (const r of [r0, r1]) {
            q.beginPath();
            q.arc(0, 0, r, 0, TAU);
            q.stroke();
          }
        });
      g.save();
      g.translate(cx, cy);
      g.rotate(ang);
      g.drawImage(L, -S / 2, -S / 2, S, S);
      g.restore();
    };
    const cut = (q, f, col) => {
      q.fillStyle = "rgba(255,240,210,.55)";
      q.save();
      q.translate(1, 1.3);
      f();
      q.fill();
      q.restore();
      q.fillStyle = col || "#6e4229";
      f();
      q.fill();
    };
    g.fillStyle = "rgba(40,5,20,.4)";
    g.beginPath();
    g.arc(cx + 5, cy + 9, 139, 0, TAU);
    g.fill();
    ring("d1", 112, 138, t * 0.0052, (q) => {
      for (let i = 0; i < 32; i++) {
        q.save();
        q.rotate((i * TAU) / 32);
        cut(
          q,
          () => {
            q.beginPath();
            q.moveTo(-9, -115);
            q.lineTo(0, -134);
            q.lineTo(9, -115);
          },
          i % 4 ? "#8f3a2a" : "#137d78",
        );
        q.restore();
      }
    });
    ring("d2", 84, 112, -t * 0.009, (q) => {
      for (let i = 0; i < 20; i++) {
        q.save();
        q.rotate((i * TAU) / 20);
        q.strokeStyle = "#5b3722";
        q.lineWidth = 2;
        q.beginPath();
        q.moveTo(-13, -84);
        q.lineTo(-17, -112);
        q.stroke();
        const d = (i % 13) + 1,
          b = Math.floor(d / 5),
          r = d % 5;
        for (let k = 0; k < b; k++)
          cut(
            q,
            () => {
              q.beginPath();
              q.rect(-10, -91 - k * 5.4, 20, 3.4);
            },
            "#6e2a20",
          );
        for (let k = 0; k < r; k++)
          cut(
            q,
            () => {
              q.beginPath();
              q.arc((k - (r - 1) / 2) * 6, -94.5 - b * 5.4, 2.5, 0, TAU);
            },
            "#6e2a20",
          );
        q.restore();
      }
    });
    ring("d3", 68, 84, t * 0.014, (q) => {
      for (let i = 0; i < 16; i++) {
        q.save();
        q.rotate((i * TAU) / 16);
        cut(
          q,
          () => {
            q.beginPath();
            for (const [a, b] of [
              [-11, -70],
              [11, -70],
              [11, -74],
              [6, -74],
              [6, -78],
              [2, -78],
              [2, -82],
              [-2, -82],
              [-2, -78],
              [-6, -78],
              [-6, -74],
              [-11, -74],
            ])
              q.lineTo(a, b);
          },
          i % 2 ? "#137d78" : "#8f3a2a",
        );
        q.restore();
      }
    });
    g.fillStyle = rad(g, cx - 20, cy - 24, 4, 80, [
      [0, "#3c2a3c"],
      [1, "#140a18"],
    ]);
    g.beginPath();
    g.arc(cx, cy, 67, 0, TAU);
    g.fill();
    /* the inlay breaks out over the rings */
    g.save();
    g.translate(2.5, 4.5);
    rope(g, E, 17, "rgba(30,8,12,.6)");
    g.restore();
    rope(g, E, 17, "#5b3722");
    rope(g, E, 13.5, "#ffe9c4");
    rope(g, E, 10.4, "#0f8f88");
    rope(g, E, 10.4, "#2fd0c0", [9, 2]);
    g.save();
    g.translate(-1, -1.5);
    rope(g, E, 1.8, "rgba(230,255,250,.8)", [5, 6]);
    g.restore();
    if (t)
      for (let k = 0; k < 24; k++) {
        const e = E[(Math.floor(t * 1.3) - k + 3600) % 360];
        g.fillStyle = `rgba(255,214,90,${0.8 * (1 - k / 24)})`;
        g.beginPath();
        g.arc(e.x, e.y, 5.5 * (1 - k / 30), 0, TAU);
        g.fill();
      }
    for (let i = 0; i < 26; i++) {
      const x = rnd(i, 1) * 396,
        y = (rnd(i, 2) * h * 0.53 + t * 0.7) % (h * 0.53);
      if (Math.hypot(x - cx, y - cy) < 146 || (x < 165 && y < 98)) continue;
      g.save();
      g.translate(x, y);
      g.rotate(rnd(i, 3) * 6 + t / 22);
      g.fillStyle = i % 3 ? "#ffa41c" : "#ff6a1c";
      for (let k = 0; k < 8; k++) {
        g.rotate(TAU / 8);
        g.beginPath();
        g.ellipse(0, -4, 2.4, 4, 0, 0, TAU);
        g.fill();
      }
      g.fillStyle = "#ffd75a";
      g.beginPath();
      g.arc(0, 0, 2.4, 0, TAU);
      g.fill();
      g.restore();
    }
    lower(o, "rodriguez");
  },
};
export default theme;
