import { rgb, pic } from "../engine";
import { TAU, rnd, layer, even } from "../kit";
import { lower } from "../lower/index";

/* Miami: an arcade cabinet; everything is drawn on 144 pixels and forced to a 16-colour palette. */
const theme = {
  cls: "u-atari",
  flat: 1,
  title: "<b>Miami</b>International Autodrome",
  tilt: 0.86,
  box: [0.1, 0.2, 0.8, 0.36],
  ground: "#0d0221",
  ink: "#fff",
  podium(c, fin) {
    const pt = [25, 18, 15];
    return [0, 1, 2]
      .map((i) => {
        const t = c.top[i];
        return `<li class="row r${i}"><span>${i + 1}.</span>${fin ? pic(t) : '<span class="pic q">?</span>'}<span>${fin ? t.code : "---"}</span><span>${fin ? pt[i] : 0} PUAN</span></li>`;
      })
      .join("");
  },
  full(o) {
    const { g, W, H, P, t } = o,
      N = 144,
      k = N / W,
      M = Math.round(H * k),
      v = layer(o, "p", N, M, () => {}),
      q = v.getContext("2d"),
      hz = Math.round(M * 0.36),
      lo = Math.round(M * 0.555);
    q.setTransform(1, 0, 0, 1, 0, 0);
    let G = q.createLinearGradient(0, 0, 0, hz);
    [
      [0, "#1b0a4a"],
      [0.4, "#7a1fa2"],
      [0.75, "#ff2e88"],
      [1, "#ffb03a"],
    ].forEach((s) => G.addColorStop(...s));
    q.fillStyle = G;
    q.fillRect(0, 0, N, hz);
    const sx = N * 0.5,
      r = 30;
    G = q.createLinearGradient(0, hz - r * 1.35, 0, hz);
    G.addColorStop(0, "#fff36b");
    G.addColorStop(1, "#ff5a3c");
    q.fillStyle = G;
    q.beginPath();
    q.arc(sx, hz - r * 0.38, r, 0, TAU);
    q.fill();
    G = q.createLinearGradient(0, 0, 0, hz);
    [
      [0, "#1b0a4a"],
      [0.4, "#7a1fa2"],
      [0.75, "#ff2e88"],
      [1, "#ffb03a"],
    ].forEach((s) => G.addColorStop(...s));
    q.fillStyle = G;
    for (let i = 0; i < 5; i++) q.fillRect(0, hz - 4 - i * 7, N, (4 - i * 0.7) | 0);
    G = q.createLinearGradient(0, hz, 0, lo);
    G.addColorStop(0, "#19c6d1");
    G.addColorStop(1, "#1b0a4a");
    q.fillStyle = G;
    q.fillRect(0, hz, N, lo - hz);
    q.fillStyle = "#fff36b";
    for (let i = 0; i < 17; i++) {
      const y = hz + 1 + i * 2,
        w = (20 - i) * (0.6 + 0.8 * rnd(i, Math.floor(t / 12)));
      q.fillRect((sx - w / 2 + (rnd(i, 3) - 0.5) * 8) | 0, y, w | 0, 1);
    }
    q.fillStyle = "#0d0221";
    q.fillRect(0, lo, N, M - lo);
    const palm = (x, y, s, f) => {
      q.strokeStyle = q.fillStyle = "#0d0221";
      q.lineWidth = 2.6;
      q.beginPath();
      q.moveTo(x, y);
      q.quadraticCurveTo(x + f * 2 * s, y - 20 * s, x + f * 8 * s, y - 34 * s);
      q.stroke();
      const X = x + f * 8 * s,
        Y = y - 34 * s;
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * 0.98 + i * Math.PI * 0.32 + Math.sin(t / 20 + i) * 0.04,
          l = 15 * s,
          ex = X + Math.cos(a) * l,
          ey = Y + Math.sin(a) * l * 0.6 + 5 * s;
        q.beginPath();
        q.moveTo(X, Y);
        q.quadraticCurveTo(X + Math.cos(a) * l * 0.6, Y + Math.sin(a) * l * 0.7 - 3 * s, ex, ey);
        q.quadraticCurveTo(X + Math.cos(a) * l * 0.5, Y + Math.sin(a) * l * 0.4 + 2 * s, X, Y + 2);
        q.fill();
      }
    };
    palm(5, lo + 2, 1.25, 1);
    palm(N - 6, lo + 2, 1.05, -1);
    palm(17, lo + 2, 0.8, 1);
    const n = P.length;
    P.map((p, i) => [p, P[(i + 1) % n]])
      .sort((a, b) => b[0].d + b[1].d - (a[0].d + a[1].d))
      .forEach(([a, b]) => {
        q.fillStyle = q.strokeStyle = "#c2186b";
        q.lineWidth = 1;
        q.beginPath();
        q.moveTo(a.x * k, a.t * k);
        q.lineTo(b.x * k, b.t * k);
        q.lineTo(b.x * k, b.t * k + 7);
        q.lineTo(a.x * k, a.t * k + 7);
        q.fill();
        q.stroke();
        q.strokeStyle = "#0d0221";
        q.lineWidth = 6;
        q.beginPath();
        q.moveTo(a.x * k, a.t * k);
        q.lineTo(b.x * k, b.t * k);
        q.stroke();
      });
    q.strokeStyle = "#fff";
    q.lineWidth = 2.6;
    q.lineJoin = "round";
    q.beginPath();
    P.forEach((p, i) => (i ? q.lineTo(p.x * k, p.t * k) : q.moveTo(p.x * k, p.t * k)));
    q.closePath();
    q.stroke();
    const E = even(P, 240),
      car = (s, col) => {
        const e = E[Math.floor(((s % 240) + 240) % 240)];
        q.fillStyle = "#0d0221";
        q.fillRect(Math.round(e.x * k) - 3, Math.round(e.y * k) - 3, 7, 6);
        q.fillStyle = col;
        q.fillRect(Math.round(e.x * k) - 2, Math.round(e.y * k) - 2, 5, 4);
      };
    car(t * 1.6 + 20, "#fff36b");
    car(t * 1.55 + 6, "#19c6d1");
    const pal = [
        "#0d0221",
        "#1b0a4a",
        "#3d1278",
        "#7a1fa2",
        "#c2186b",
        "#ff2e88",
        "#ff5a3c",
        "#ffb03a",
        "#fff36b",
        "#ffffff",
        "#19c6d1",
        "#0e7c9e",
        "#134074",
      ].map(rgb),
      I = q.getImageData(0, 0, N, M),
      D = I.data,
      by = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let y = 0, i = 0; y < M; y++)
      for (let x = 0; x < N; x++, i += 4) {
        const b = (by[(y & 3) * 4 + (x & 3)] - 7.5) * 3.4;
        let m = 1e9,
          c0;
        for (const c of pal) {
          const e = (c[0] - D[i] - b) ** 2 + (c[1] - D[i + 1] - b) ** 2 + (c[2] - D[i + 2] - b) ** 2;
          if (e < m) {
            m = e;
            c0 = c;
          }
        }
        D[i] = c0[0];
        D[i + 1] = c0[1];
        D[i + 2] = c0[2];
        D[i + 3] = 255;
      }
    q.putImageData(I, 0, 0);
    g.imageSmoothingEnabled = false;
    g.drawImage(v, 0, 0, W, H);
    g.imageSmoothingEnabled = true;
    g.fillStyle = "rgba(0,0,0,.17)";
    for (let y = 0; y < H; y += 3) g.fillRect(0, y, W, 1);
    const V = g.createRadialGradient(W / 2, H * 0.45, W * 0.5, W / 2, H * 0.45, W * 1.05);
    V.addColorStop(0, "rgba(0,0,0,0)");
    V.addColorStop(1, "rgba(0,0,0,.5)");
    g.fillStyle = V;
    g.fillRect(0, 0, W, H);
    lower(o, "miami");
  },
};
export default theme;
