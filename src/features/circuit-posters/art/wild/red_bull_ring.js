import { sunDisc, sunAt } from "../engine";
import { TAU, rnd, even } from "../kit";
import FIG from "../figures.json";
import { lower } from "../lower/index";

const CLEF = { d: FIG.clef.d, u: FIG.clef.u };

/* Red Bull Ring: the lap's height profile is a waltz written on a stave shaped like the track. */
const theme = {
  cls: "u-nota",
  title: "<b>Red Bull Ring</b>Spielberg Valsi",
  flat: 1,
  tilt: 0.92,
  box: [0.12, 0.225, 0.8, 0.39],
  ground: "#f7f0e0",
  r1: "#c8102e",
  ink: "#1b1512",
  tune(E, mx) {
    return Array.from({ length: 24 }, (_, i) => {
      const v = E[Math.round(((i + 0.5) * E.length) / 24) % E.length].m / mx;
      return [0, 1, 2, 4, 5, 7, 8, 9, 11, 12][Math.round(v * 9)];
    });
  },
  full(o) {
    const { g, W, H, P, t, a, c } = o,
      u = W / 396,
      gap = 5.6 * u,
      E = even(P, 480),
      n = E.length,
      mx = Math.max(...P.map((p) => p.m));
    g.fillStyle = "#f7f0e0";
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(150,110,60,${0.05 + 0.07 * rnd(i, 7)})`;
      g.fillRect(rnd(i, 1) * W, rnd(i, 2) * H, 1.4, 1.4);
    }
    let ar = 0;
    E.forEach((e, i) => {
      const b = E[(i + 1) % n];
      ar += e.x * b.y - b.x * e.y;
    });
    const up = ar > 0 ? 1 : -1;
    const N = E.map((e, i) => {
      let x = 0,
        y = 0;
      for (let k = -14; k <= 14; k++) {
        const q = E[(i + k + n) % n],
          w = 1 - Math.abs(k) / 15;
        x += q.ty * w;
        y -= q.tx * w;
      }
      const l = Math.hypot(x, y) || 1;
      return [(x / l) * up, (y / l) * up];
    });
    const at = (i, v) => {
      i = ((Math.round(i) % n) + n) % n;
      return [E[i].x + N[i][0] * v, E[i].y + N[i][1] * v];
    };
    g.lineJoin = "round";
    g.strokeStyle = "#1b1512";
    g.lineWidth = 1.1 * u;
    for (let k = -2; k <= 2; k++) {
      g.beginPath();
      for (let i = 0; i < n; i++) {
        const q = at(i, k * gap);
        i ? g.lineTo(...q) : g.moveTo(...q);
      }
      g.closePath();
      g.stroke();
    }
    for (let b = 0; b < 8; b++) {
      g.lineWidth = (b ? 1.4 : 3) * u;
      g.beginPath();
      g.moveTo(...at((b * n) / 8, -2 * gap));
      g.lineTo(...at((b * n) / 8, 2 * gap));
      g.stroke();
    }
    const T = this.tune(E, mx),
      B = a._beat ?? -1;
    T.forEach((s, i) => {
      const p = ((i + 0.5) * n) / 24,
        v = ((s - 6) * gap) / 2,
        [x, y] = at(p, v),
        k = Math.round(p) % n,
        an = Math.atan2(N[k][1], N[k][0]) + Math.PI / 2,
        on = i === B;
      g.save();
      g.translate(x, y);
      g.rotate(an);
      g.fillStyle = g.strokeStyle = on ? "#c8102e" : "#1b1512";
      if (on) g.scale(1.5, 1.5);
      if (s === 0 || s === 12) {
        g.lineWidth = 1.1 * u;
        g.beginPath();
        g.moveTo(-6 * u, 0);
        g.lineTo(6 * u, 0);
        g.stroke();
      }
      g.lineWidth = 1.5 * u;
      const d = s < 6 ? 1 : -1;
      g.beginPath();
      g.moveTo(3.4 * u * d, 0);
      g.lineTo(3.4 * u * d, -22 * u * d);
      g.stroke();
      g.rotate(-0.35);
      g.beginPath();
      g.ellipse(0, 0, 4.3 * u, 3.1 * u, 0, 0, TAU);
      g.fill();
      g.restore();
    });
    const w = t ? ((t / 360) * n * 0.9) % n : B >= 0 ? ((B + 0.5) * n) / 24 : null;
    if (w != null) {
      const [x, y] = at(w, 4.6 * gap);
      g.fillStyle = "#c8102e";
      g.beginPath();
      g.arc(x, y, 4.5 * u, 0, TAU);
      g.fill();
    }
    g.save();
    g.translate(W * 0.06, H * 0.335);
    const k = (W * 0.15) / CLEF.u;
    g.scale(k, -k);
    g.fillStyle = "#1b1512";
    g.fill(new Path2D(CLEF.d));
    g.restore();
    const S = sunAt(c, W, H);
    sunDisc(g, S.x, S.y, S.r, S.dusk);
    lower(o, "red_bull_ring");
  },
  mount(a, c) {
    const li = a.parentNode,
      b = document.createElement("button");
    b.type = "button";
    b.className = "play";
    b.textContent = "Pisti dinle";
    li.append(b);
    let stop;
    b.onclick = () => {
      if (stop) {
        stop();
        return;
      }
      const X = new AudioContext(),
        th = theme,
        z = c.pts.map((p) => p[2]),
        z0 = Math.min(...z),
        P = c.pts.map((p) => ({ x: p[0], t: p[1], m: (p[2] - z0) / 10 })),
        T = th.tune(even(P, 480), Math.max(...P.map((p) => p.m))),
        bt = 0.42,
        t0 = X.currentTime + 0.08,
        semi = [0, 2, 4, 5, 7, 9, 11];
      const note = (step, when, len, vol, oct = 0) => {
        const hz = 261.63 * 2 ** ((semi[step % 7] + 12 * Math.floor(step / 7) + 12 * oct) / 12);
        for (const [m, v] of [
          [1, 1],
          [2, 0.32],
          [3, 0.12],
        ]) {
          const s = X.createOscillator(),
            e = X.createGain();
          s.frequency.value = hz * m;
          e.gain.setValueAtTime(0, when);
          e.gain.linearRampToValueAtTime(vol * v, when + 0.012);
          e.gain.exponentialRampToValueAtTime(0.0008, when + len);
          s.connect(e).connect(X.destination);
          s.start(when);
          s.stop(when + len + 0.05);
        }
      };
      const ch = [
        [0, 2, 4],
        [5, 0, 2],
        [3, 5, 0],
        [4, 6, 1],
        [0, 2, 4],
        [5, 0, 2],
        [4, 6, 1],
        [0, 2, 4],
      ];
      T.forEach((s, i) => {
        const w = t0 + i * bt,
          h = ch[i >> 3 ? Math.floor(i / 3) : Math.floor(i / 3)];
        note(s, w, 0.9, 0.17);
        i % 3 ? [h[1], h[2]].forEach((q) => note(q, w, 0.3, 0.05)) : note(h[0], w, 0.8, 0.15, -1);
      });
      note(7, t0 + 24 * bt, 2, 0.17);
      let on = true;
      const f = () => {
        if (!on) return;
        const k = Math.floor((X.currentTime - t0) / bt);
        if (k >= 25) {
          stop();
          return;
        }
        if (k !== a._beat) {
          a._beat = k < 24 ? k : 23;
          a._draw(0);
        }
        requestAnimationFrame(f);
      };
      stop = () => {
        on = false;
        stop = null;
        a._beat = -1;
        X.close();
        b.textContent = "Pisti dinle";
        if (a.isConnected) a._draw(0);
      };
      b.textContent = "Durdur";
      f();
    };
    return () => {
      stop?.();
      b.remove();
    };
  },
};
export default theme;
