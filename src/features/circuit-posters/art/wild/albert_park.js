import { TAU, rnd, kit, paint, rope, lin, fig } from "../kit";
import { lower } from "../lower/index";

/* Melbourne: a warning sign in the red centre; the kangaroo laps it. */
const theme = {
  cls: "u-kanguru",
  title: "<b>Melbourne</b>Albert Park Circuit",
  flat: 1,
  tilt: 1,
  box: [0.02, 0.18, 0.96, 0.29],
  ground: "#8c2a12",
  ink: "#fff1d6",
  full(o) {
    const K = kit(o, 360),
      { g, h, E, t } = K,
      cx = 198,
      cy = h * 0.327,
      S = 162;
    paint(K, "col", (q) => {
      q.fillStyle = lin(q, 0, 0, 0, h * 0.5, [
        [0, "#1c6fa8"],
        [0.45, "#7cc0cf"],
        [0.8, "#ffd59a"],
        [1, "#ff9d5c"],
      ]);
      q.fillRect(0, 0, 396, h * 0.5);
      q.fillStyle = "#b5502c";
      q.beginPath();
      q.moveTo(-10, h * 0.49);
      q.lineTo(20, h * 0.476);
      q.bezierCurveTo(50, h * 0.42, 90, h * 0.425, 130, h * 0.424);
      q.bezierCurveTo(230, h * 0.42, 270, h * 0.415, 300, h * 0.43);
      q.bezierCurveTo(330, h * 0.44, 338, h * 0.475, 410, h * 0.485);
      q.lineTo(410, h * 0.5);
      q.fill();
      q.strokeStyle = "rgba(110,30,15,.35)";
      q.lineWidth = 2;
      for (let i = 0; i < 20; i++) {
        const x = 48 + i * 14;
        q.beginPath();
        q.moveTo(x, h * 0.435);
        q.quadraticCurveTo(x + 5, h * 0.46, x + 1, h * 0.485);
        q.stroke();
      }
      q.fillStyle = lin(q, 0, h * 0.48, 0, h, [
        [0, "#d5592a"],
        [0.3, "#a83616"],
        [1, "#6d1d0c"],
      ]);
      q.fillRect(0, h * 0.482, 396, h);
      q.fillStyle = "#3b3a40";
      q.beginPath();
      q.moveTo(330, h * 0.482);
      q.lineTo(336, h * 0.482);
      q.lineTo(420, h * 0.56);
      q.lineTo(300, h * 0.56);
      q.fill();
      for (let i = 0; i < 60; i++) {
        const y = h * (0.49 + 0.5 * rnd(i, 1) ** 1.5),
          x = rnd(i, 2) * 396,
          s = 3 + (y / h - 0.48) * 22;
        q.strokeStyle = rnd(i, 3) > 0.5 ? "rgba(230,190,110,.55)" : "rgba(120,130,70,.55)";
        q.lineWidth = 1.2;
        for (let k = -3; k < 4; k++) {
          q.beginPath();
          q.moveTo(x, y);
          q.lineTo(x + k * s * 0.35, y - s);
          q.stroke();
        }
      }
      q.fillStyle = "rgba(110,30,12,.45)";
      q.fillRect(0, h * 0.553, 396, h);
    });
    /* the sign */
    g.fillStyle = "rgba(60,15,5,.35)";
    g.beginPath();
    g.ellipse(cx + 40, h * 0.547, 62, 5, 0, 0, TAU);
    g.fill();
    g.fillStyle = "#7f858c";
    g.fillRect(cx - 6, cy, 12, h * 0.55 - cy);
    g.fillStyle = "#b9bfc6";
    g.fillRect(cx - 6, cy, 4, h * 0.55 - cy);
    g.save();
    g.translate(cx, cy);
    g.rotate(Math.sin(t / 14) * (t ? 0.012 : 0));
    const dia = (s, r, col) => {
      g.save();
      g.rotate(Math.PI / 4);
      g.fillStyle = col;
      g.beginPath();
      g.roundRect(-s * 0.707, -s * 0.707, s * 1.414, s * 1.414, r);
      g.fill();
      g.restore();
    };
    dia(S * 0.98, 16, "#111");
    dia(S * 0.955, 14, "#ffc20e");
    dia(S * 0.9, 11, "#111");
    dia(
      S * 0.87,
      9,
      lin(g, -S, -S, S, S, [
        [0, "#ffd645"],
        [1, "#f7ae00"],
      ]),
    );
    g.translate(-cx, -cy);
    rope(g, E, 12.5, "#141414");
    rope(g, E, 1.5, "#ffc20e", [9, 8]);
    for (const [x, y] of [
      [cx, cy - S * 0.75],
      [cx, cy + S * 0.75],
    ]) {
      g.fillStyle = "#8d9299";
      g.beginPath();
      g.arc(x, y, 4.4, 0, TAU);
      g.fill();
      g.fillStyle = "#e6e9ec";
      g.beginPath();
      g.arc(x - 1, y - 1, 2, 0, TAU);
      g.fill();
    }
    const i0 = Math.floor(t * 1.15) % 360,
      e = E[i0],
      hop = Math.abs(Math.sin(t / 6)) * 17,
      dir = e.tx < 0 ? 1 : -1;
    g.fillStyle = "rgba(120,75,0,.45)";
    g.beginPath();
    g.ellipse(e.x, e.y + 2, 15 - hop * 0.3, 4, 0, 0, TAU);
    g.fill();
    fig(g, "kangaroo", e.x + 1.6, e.y - 23 - hop + 1.6, 56, "#ffc20e", 0, dir);
    fig(g, "kangaroo", e.x, e.y - 23 - hop, 54, "#c22a12", Math.sin(t / 6) * 0.1, dir);
    g.restore();
    g.fillStyle = "#111";
    g.beginPath();
    g.roundRect(cx - 49, h * 0.5, 98, 27, 4);
    g.fill();
    g.fillStyle = "#ffc20e";
    g.beginPath();
    g.roundRect(cx - 46.5, h * 0.5 + 2.5, 93, 22, 3);
    g.fill();
    g.fillStyle = "#111";
    g.font = '400 16px "U Tup"';
    g.textAlign = "center";
    g.fillText("58 LAPS", cx, h * 0.5 + 19);
    lower(o, "albert_park");
  },
};
export default theme;
