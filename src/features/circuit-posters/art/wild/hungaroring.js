import { TAU, rnd, kit, paint, rope, rad, smooth } from "../kit";
import { lower } from "../lower/index";

/* Budapest: a colour cube whose top layer turns, and the lap turns with it. */
const theme = {
  cls: "u-kup",
  title: "<b>Hungaroring</b>Budapest",
  flat: 1,
  tilt: 1,
  box: [0, 0, 1, 1],
  ground: "#1a1c2b",
  ink: "#fff",
  full(o) {
    const K = kit(o, 300),
      { g, h, E, t } = K,
      cx = 198,
      cy = h * 0.345,
      s = 82,
      el = 0.9,
      se = Math.sin(el),
      ce = Math.cos(el),
      yaw = Math.PI / 4 + 0.1,
      CL = ["#e8332c", "#ffd21f", "#1e9e57", "#1f63d6", "#ff8a1c", "#f5f5f0"];
    g.fillStyle = rad(g, cx, cy, 20, 330, [
      [0, "#4b4f7a"],
      [1, "#1a1c2b"],
    ]);
    g.fillRect(0, 0, 396, h);
    paint(K, "desen", (q) => {
      for (let y = 0, j = 0; y < h; y += 33, j++)
        for (let i = 0; i < 12; i++) {
          q.fillStyle = CL[Math.floor(rnd(i, j) * 6)];
          q.globalAlpha = 0.07;
          q.beginPath();
          q.roundRect(i * 33 + 2, y + 2, 29, 29, 5);
          q.fill();
        }
    });
    const pr = (x, y, z, a) => {
        const w = yaw + a,
          X = x * Math.cos(w) - y * Math.sin(w),
          Y = x * Math.sin(w) + y * Math.cos(w);
        return [cx + X * s, cy + Y * se * s - z * ce * s];
      },
      quad = (P, col, sh) => {
        g.fillStyle = col;
        g.beginPath();
        P.forEach((p) => g.lineTo(...p));
        g.closePath();
        g.fill();
        if (sh) {
          g.fillStyle = `rgba(0,0,20,${sh})`;
          g.fill();
        }
      };
    g.fillStyle = "rgba(0,0,10,.4)";
    g.beginPath();
    g.ellipse(cx + 6, cy + s * ce + 36, 142, 72, 0, 0, TAU);
    g.fill();
    const T = t / 42,
      step = Math.floor(T),
      tw = ((step + smooth((T - step) * 1.5)) * Math.PI) / 2,
      lay = (z0, a, id) => {
        const z1 = z0 + 2 / 3,
          F = [
            [0, [1, 1]],
            [1, [-1, 1]],
            [2, [-1, -1]],
            [3, [1, -1]],
          ];
        for (const [f] of F) {
          const nrm = [Math.cos((f * Math.PI) / 2), Math.sin((f * Math.PI) / 2)],
            Y = nrm[0] * Math.sin(yaw + a) + nrm[1] * Math.cos(yaw + a),
            X = nrm[0] * Math.cos(yaw + a) - nrm[1] * Math.sin(yaw + a);
          if (Y <= 0.01) continue;
          const at = (u, z) => pr(nrm[0] - nrm[1] * u, nrm[1] + nrm[0] * u, z, a);
          quad([at(-1, z0), at(1, z0), at(1, z1), at(-1, z1)], "#0b0c12");
          for (let k = 0; k < 3; k++) {
            const u0 = -1 + (k * 2) / 3 + 0.045,
              u1 = u0 + 2 / 3 - 0.09;
            quad(
              [at(u0, z0 + 0.045), at(u1, z0 + 0.045), at(u1, z1 - 0.045), at(u0, z1 - 0.045)],
              CL[Math.floor(rnd(f * 3 + k, id * 7 + 3) * 6)],
              X > 0 ? 0.28 : 0.06,
            );
          }
        }
      };
    lay(-1, 0, 1);
    lay(-1 / 3, 0, 2);
    const cp = (z, a, col) => quad([pr(-1, -1, z, a), pr(1, -1, z, a), pr(1, 1, z, a), pr(-1, 1, z, a)], col);
    cp(1 / 3, 0, "#0b0c12");
    lay(1 / 3, tw, 3);
    cp(1, tw, "#0b0c12");
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        const x = -1 + (i * 2) / 3 + 0.045,
          y = -1 + (j * 2) / 3 + 0.045,
          d = 2 / 3 - 0.09;
        quad(
          [pr(x, y, 1, tw), pr(x + d, y, 1, tw), pr(x + d, y + d, 1, tw), pr(x, y + d, 1, tw)],
          CL[(i * 2 + j * 3 + 1) % 6],
        );
      }
    const x0 = Math.min(...E.map((e) => e.x)),
      x1 = Math.max(...E.map((e) => e.x)),
      y0 = Math.min(...E.map((e) => e.y)),
      y1 = Math.max(...E.map((e) => e.y)),
      k = 1.62 / Math.max(x1 - x0, y1 - y0),
      Q = E.map((e) => {
        const a = (e.x - (x0 + x1) / 2) * k,
          b = (e.y - (y0 + y1) / 2) * k,
          p = pr(a, b, 1, tw);
        return { x: p[0], y: p[1] };
      });
    g.save();
    g.translate(0, 3);
    rope(g, Q, 15, "rgba(0,0,15,.5)");
    g.restore();
    rope(g, Q, 14, "#fff");
    rope(g, Q, 9.4, "#0b0c12");
    rope(g, Q, 1.3, "#fff", [6, 6]);
    lower(o, "hungaroring");
  },
};
export default theme;
