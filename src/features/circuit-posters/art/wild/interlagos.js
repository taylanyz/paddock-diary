import { TAU, rnd, kit, paint, trace, rope, lin } from "../kit";

/* Interlagos: a wet lap of honour. The track takes the place of the flag's blue globe. */
const theme = {
  cls: "u-brezilya",
  title: "<b>Interlagos</b>São Paulo",
  flat: 1,
  fit: 1,
  tilt: 1,
  box: [0.2, 0.18, 0.64, 0.235],
  ground: "#052a1a",
  ink: "#ffdf00",
  sub: () => "1991: vites altıda takılı kaldı, yine kazandı",
  full(o) {
    const K = kit(o, 360),
      { g, h, E, t } = K,
      road = h * 0.468,
      B = h * 0.533;
    paint(K, "bayrak", (q) => {
      q.fillStyle = lin(q, 0, 0, 0, road, [
        [0, "#00602b"],
        [0.5, "#009b3a"],
        [1, "#006b2e"],
      ]);
      q.fillRect(0, 0, 396, h);
      q.fillStyle = "#ffdf00";
      q.beginPath();
      const W = (x, y) => [x, y + 7 * Math.sin(x / 43) + 4 * Math.sin(x / 19 + y / 60)];
      const D = [
        [198, 84],
        [398, h * 0.307],
        [198, h * 0.307 * 2 - 84],
        [-2, h * 0.307],
      ];
      D.forEach((a, k) => {
        const b = D[(k + 1) % 4];
        for (let i = 0; i < 24; i++) q.lineTo(...W(a[0] + ((b[0] - a[0]) * i) / 24, a[1] + ((b[1] - a[1]) * i) / 24));
      });
      q.fill();
    });
    /* cloth folds roll across */
    for (let i = 0; i < 9; i++) {
      const x = ((i * 58 + t * 1.3) % 522) - 70;
      g.fillStyle = lin(g, x, 0, x + 58, 0, [
        [0, "rgba(0,20,10,0)"],
        [0.35, "rgba(0,20,10,.3)"],
        [0.6, "rgba(255,255,255,.13)"],
        [1, "rgba(255,255,255,0)"],
      ]);
      g.beginPath();
      g.moveTo(x, 0);
      g.bezierCurveTo(x + 26, h * 0.15, x - 18, h * 0.32, x + 12, road);
      g.lineTo(x + 70, road);
      g.bezierCurveTo(x + 40, h * 0.32, x + 84, h * 0.15, x + 58, 0);
      g.fill();
    }
    g.save();
    g.translate(0, 5);
    rope(g, E, 17, "rgba(0,30,15,.4)");
    g.restore();
    rope(g, E, 16, "#fff");
    g.fillStyle = "#002776";
    trace(g, E);
    g.fill();
    g.save();
    trace(g, E);
    g.clip();
    for (let i = 0; i < 46; i++) {
      g.fillStyle = "#fff";
      const x = 70 + rnd(i, 1) * 260,
        y = h * (0.2 + 0.23 * rnd(i, 2)),
        r = (0.7 + 1.5 * rnd(i, 3)) * (1 + 0.3 * Math.sin(t / 5 + i));
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    }
    g.restore();
    rope(g, E, 10, "#fff");
    rope(g, E, 6.5, "#101820");
    rope(g, E, 1.2, "#fff", [7, 7]);
    g.fillStyle = lin(g, 0, 0, 200, 0, [
      [0, "rgba(0,45,20,.85)"],
      [0.55, "rgba(0,45,20,.6)"],
      [1, "rgba(0,45,20,0)"],
    ]);
    g.fillRect(0, 0, 200, 104);
    /* wet road */
    g.fillStyle = lin(g, 0, road, 0, B, [
      [0, "#f4e58c"],
      [0.3, "#a9b98a"],
      [1, "#4d6e5c"],
    ]);
    g.fillRect(0, road, 396, B - road);
    g.fillStyle = lin(g, 0, road - 46, 0, road + 4, [
      [0, "rgba(255,250,205,0)"],
      [1, "rgba(255,250,205,.8)"],
    ]);
    g.fillRect(0, road - 46, 396, 48);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = ["rgba(255,223,0,.38)", "rgba(0,190,90,.32)", "rgba(255,255,255,.28)"][i % 3];
      g.fillRect(
        ((rnd(i, 1) * 440 - ((t * 2.4) % 440) + 440) % 440) - 30,
        road + 3 + rnd(i, 2) * (B - road - 5),
        12 + 34 * rnd(i, 3),
        1.3,
      );
    }
    /* silhouette: arm up, flag in hand */
    const cx = 34,
      cy = B - 9;
    g.save();
    g.translate(cx, cy + (t ? Math.sin(t / 3) * 0.5 : 0));
    for (let i = 0; i < 26; i++) {
      const z = (rnd(i, 1) + t * 0.05) % 1;
      g.fillStyle = `rgba(225,240,240,${0.34 * (1 - z)})`;
      g.beginPath();
      g.arc(22 - z * 105, -7 - z * 34 * rnd(i, 2), 3 + z * 13, 0, TAU);
      g.fill();
    }
    g.fillStyle = "#050807";
    g.strokeStyle = "#050807";
    g.fill(
      new Path2D(
        "M0-42H34V-36H30L31-12H20L16-30L4-31V-12H0ZM16-6L20-23C40-33 58-40 74-46L84-47L90-31L104-29L118-25C148-20 180-13 206-8L208-4H16ZM186-9H220V-3H186ZM214-15H221V-2H214Z",
      ),
    );
    for (const [x, r] of [
      [38, 15.5],
      [168, 13.5],
    ]) {
      g.beginPath();
      g.arc(x, -r + 5, r, 0, TAU);
      g.fill();
      g.save();
      g.strokeStyle = "rgba(255,223,0,.55)";
      g.lineWidth = 1.1;
      g.beginPath();
      g.arc(x, -r + 5, r * 0.52, t / 3, t / 3 + 4.6);
      g.stroke();
      g.restore();
    }
    g.beginPath();
    g.arc(98, -36, 7.6, 0, TAU);
    g.fill();
    g.lineWidth = 5;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(103, -29);
    g.lineTo(114, -40);
    g.lineTo(112, -56);
    g.stroke();
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(113, -48);
    g.lineTo(108, -98);
    g.stroke();
    const fl = (x, y) => [108 - x, -97 + y + Math.sin(x / 9 - t / 4) * (1.5 + x / 16)];
    g.fillStyle = "#009b3a";
    g.strokeStyle = "#fff";
    g.lineWidth = 2.4;
    g.beginPath();
    for (let x = 0; x <= 58; x += 4) g.lineTo(...fl(x, 0));
    for (let x = 58; x >= 0; x -= 4) g.lineTo(...fl(x, 34));
    g.closePath();
    g.stroke();
    g.fill();
    g.fillStyle = "#ffdf00";
    g.beginPath();
    for (const p of [
      [29, 3],
      [53, 17],
      [29, 31],
      [5, 17],
    ])
      g.lineTo(...fl(...p));
    g.fill();
    g.fillStyle = "#002776";
    g.beginPath();
    g.arc(...fl(29, 17), 7, 0, TAU);
    g.fill();
    g.restore();
    g.strokeStyle = "rgba(225,245,240,.5)";
    g.lineWidth = 1.1;
    for (let i = 0; i < 80; i++) {
      const y = ((rnd(i, 1) * (B + 30) + t * 9) % (B + 30)) - 24,
        x = rnd(i, 2) * 440 - y * 0.16;
      if (y < 96 && x < 165) continue;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - 3.4, y + 18);
      g.stroke();
    }
    g.fillStyle = "#052a1a";
    g.fillRect(0, B, 396, h);
    g.fillStyle = "#ffdf00";
    g.fillRect(0, B, 396, 3);
  },
};
export default theme;
