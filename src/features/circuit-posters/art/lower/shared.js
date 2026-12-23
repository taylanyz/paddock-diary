import { TAU, rad } from "../kit";
import { circ } from "../shapes";

export const rect = (g, x, y, w, h, c, r = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
export const star = (g, x, y, r, c, n = 5, k = 0.42) => {
  g.fillStyle = c;
  g.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = (i * Math.PI) / n - Math.PI / 2,
      m = i % 2 ? r * k : r;
    g.lineTo(x + Math.cos(a) * m, y + Math.sin(a) * m);
  }
  g.closePath();
  g.fill();
};
export const bloom = (g, x, y, r, c, m, n = 8) => {
  for (let k = 0; k < n; k++)
    circ(g, x + Math.cos((k * TAU) / n) * r * 0.62, y + Math.sin((k * TAU) / n) * r * 0.62, r * 0.42, c);
  circ(g, x, y, r * 0.42, m);
};
/** A wide, low light centred on the card; `ry` keeps it below the title. */
export const glow = (g, y, rx, ry, stops) => {
  g.save();
  g.translate(198, y);
  g.scale(1, ry / rx);
  g.fillStyle = rad(g, 0, 0, 10, rx, stops);
  g.fillRect(-rx, -rx, rx * 2, rx * 2);
  g.restore();
};
