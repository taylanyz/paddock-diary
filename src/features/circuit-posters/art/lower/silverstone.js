import { rnd, lin } from "../kit";
import { circ, ell, line, path } from "../shapes";
import { rect } from "./shared";

const silverstone = (q) => {
  q.strokeStyle = "rgba(16,32,107,.07)";
  q.lineWidth = 1;
  for (let j = 0; j < 9; j++) {
    const y = 482 + j * 9;
    q.beginPath();
    q.moveTo(0, y);
    q.lineTo(396, y);
    for (let i = 0; i < 23; i++) {
      const x = i * 18 + (j % 2) * 9;
      q.moveTo(x, y);
      q.lineTo(x, y + 9);
    }
    q.stroke();
  }
  /* platform */
  rect(q, 0, 548, 396, 80, "#c9ccd2");
  rect(q, 0, 548, 396, 3, "#6f7685");
  rect(q, 0, 556, 396, 6, "#ffc72c");
  q.strokeStyle = "rgba(60,70,95,.25)";
  for (let i = -6; i < 14; i++) {
    q.beginPath();
    q.moveTo(198 + (i * 36 - 144) * 0.9, 562);
    q.lineTo(198 + (i * 36 - 144) * 1.5, 621);
    q.stroke();
  }
  for (const y of [578, 598]) {
    q.beginPath();
    q.moveTo(0, y);
    q.lineTo(396, y);
    q.stroke();
  }
  /* the train */
  ell(q, 190, 549, 205, 5, "rgba(10,16,50,.4)");
  const body = new Path2D("M-10 487H330C352 487 366 496 374 512C380 524 381 536 380 546H-10Z");
  q.save();
  q.clip(body);
  q.fillStyle = lin(q, 0, 487, 0, 546, [
    [0, "#f7f8fa"],
    [0.16, "#dfe3ea"],
    [1, "#c3c9d4"],
  ]);
  q.fillRect(-10, 480, 400, 70);
  rect(q, -10, 534, 400, 13, "#10206b");
  rect(q, -10, 531, 400, 3, "#dc241f");
  rect(q, -10, 487, 400, 4, "#8e97a8");
  path(q, "M334 484H390V550H348C344 526 342 504 334 484Z", "#dc241f");
  path(q, "M346 497H362C369 503 373 511 375 522H351C350 513 348 504 346 497Z", "#0f1c36");
  path(q, "M351 499L357 520", null, "rgba(255,255,255,.5)", 2);
  for (let c = 0; c < 3; c++) {
    const x = -6 + c * 114;
    for (const d of [44, 58]) {
      rect(q, x + d, 494, 13, 40, "#dc241f", 2);
      rect(q, x + d + 2.5, 498, 8, 18, "#12203f", 2);
    }
    for (const [a, w] of [
      [4, 35],
      [77, 31],
    ]) {
      rect(q, x + a, 498, w, 19, "#12203f", 4);
      for (let k = 0; k < 3; k++)
        if (rnd(c * 5 + a, k) > 0.3) {
          const X = x + a + 6 + k * 10.5;
          circ(q, X, 508, 3.2, ["#f2c9a5", "#8a5a3c", "#d9a06f"][(k + c) % 3]);
          rect(q, X - 4, 511.5, 8, 6, ["#ffc72c", "#5fb0e6", "#dc241f", "#fff"][(k * 2 + c) % 4], 2);
        }
      path(q, `M${x + a + 6} 515L${x + a + 13} 500`, null, "rgba(255,255,255,.3)", 2.4);
    }
  }
  q.restore();
  q.strokeStyle = "#10206b";
  q.lineWidth = 1.6;
  q.stroke(body);
  circ(q, 371, 539, 3.6, "#fff6c8");
  circ(q, 357, 539, 3, "#fff6c8");
  q.fillStyle = lin(q, 374, 0, 420, 0, [
    [0, "rgba(255,240,150,.75)"],
    [1, "rgba(255,240,150,0)"],
  ]);
  q.beginPath();
  q.moveTo(373, 535);
  q.lineTo(400, 524);
  q.lineTo(400, 556);
  q.lineTo(373, 543);
  q.fill();
  for (const [y, x, l] of [
    [492, 0, 40],
    [503, 0, 26],
    [525, 0, 34],
  ])
    line(
      q,
      [
        [x, y],
        [x + l, y],
      ],
      1.6,
      "rgba(255,255,255,.85)",
    );
};
export default silverstone;
