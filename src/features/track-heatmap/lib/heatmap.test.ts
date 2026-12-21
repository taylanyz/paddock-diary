// Run: npx tsx --test src/features/track-heatmap/lib/heatmap.test.ts
// All tracks, cars and laps below are synthetic ("örnek") data.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  aggregateLaps,
  aheadOf,
  binLap,
  brakeZones,
  cornerFor,
  cornerPositions,
  groupPasses,
  heatColor,
  inPit,
  joinSamples,
  loopGap,
  pointAt,
  positionGains,
  projectToLoop,
  resampleLoop,
  smoothLoop,
  straightLabel,
  type BinnedLap,
  type LapSample,
  type PlacedPass,
} from "./heatmap";

/** Örnek track: a 1000 × 500 rectangle driven anticlockwise from (0, 0); 3000 units long. */
const RECT: [number, number, number][] = [
  [0, 0, 0],
  [1000, 0, 0],
  [1000, 500, 0],
  [0, 500, 0],
];

test("resampleLoop: even steps around a closed outline", () => {
  const loop = resampleLoop(RECT, 100);
  assert.equal(loop.length, 3000);
  assert.equal(loop.x.length, 30);
  assert.deepEqual([loop.x[0], loop.y[0]], [0, 0]);
  assert.deepEqual([loop.x[10], loop.y[10]], [1000, 0]);
  assert.deepEqual([loop.x[15], loop.y[15]], [1000, 500]);
  assert.equal(loop.s[29], 2900);
});

test("projectToLoop: nearest point, distance and wrap", () => {
  const loop = resampleLoop(RECT, 100);
  const a = projectToLoop(loop, 250, 30);
  assert.equal(Math.round(a.s), 250);
  assert.equal(Math.round(a.d), 30);
  const b = projectToLoop(loop, -20, 100); // left side, driving back to the line
  assert.equal(Math.round(b.s), 2900);
  assert.equal(Math.round(b.d), 20);
  const c = projectToLoop(loop, 1010, 250, 12, 3); // with a hint
  assert.equal(Math.round(c.s), 1250);
});

test("projectToLoop: hint keeps a car on its own branch", () => {
  // Örnek figure-eight-ish: two points close together on different branches.
  const loop = resampleLoop(RECT, 100);
  const far = projectToLoop(loop, 500, 260, 5, 3); // hint near s=500 (bottom straight)
  assert.ok(far.s < 1000, "stays on the bottom branch");
  const free = projectToLoop(loop, 500, 260);
  assert.ok(free.s > 1500, "unhinted search takes the nearer top branch");
});

test("aheadOf / loopGap / pointAt", () => {
  assert.equal(aheadOf(2900, 100, 3000), 200);
  assert.equal(loopGap(2900, 100, 3000), 200);
  assert.equal(loopGap(100, 400, 3000), 300);
  const loop = resampleLoop(RECT, 100);
  assert.deepEqual(pointAt(loop, 1250).map(Math.round), [1000, 250]);
  assert.deepEqual(pointAt(loop, 3050).map(Math.round), [50, 0]);
});

test("cornerPositions, cornerFor and straightLabel", () => {
  const loop = resampleLoop(RECT, 100);
  const corners = cornerPositions(loop, [
    { number: 2, letter: "", x: 1000, y: 500 },
    { number: 1, letter: "", x: 1000, y: 0 },
    { number: 3, letter: "a", x: 0, y: 500 },
  ]);
  assert.deepEqual(
    corners.map((c) => [c.label, Math.round(c.s)]),
    [
      ["T1", 1000],
      ["T2", 1500],
      ["T3a", 2500],
    ],
  );
  assert.equal(cornerFor(corners, 900, 3000, 150, 50)?.label, "T1"); // braking before T1
  assert.equal(cornerFor(corners, 1030, 3000, 150, 50)?.label, "T1"); // just after T1
  assert.equal(cornerFor(corners, 2000, 3000, 150, 50), null); // mid-straight
  assert.equal(straightLabel(corners, 2000, 3000), "T2–T3a");
  assert.equal(straightLabel(corners, 100, 3000), "T3a–T1"); // across the line
});

/** Örnek lap on RECT: 50 m/s… speeds as given, sample every 100 units. */
function sampleLap(brakeFrom: number, brakeTo: number, startS = 0): LapSample[] {
  const out: LapSample[] = [];
  for (let s = startS, t = 0; s <= startS + 3000; s += 50, t += 100) {
    const v = ((s % 3000) + 3000) % 3000;
    const loop = resampleLoop(RECT, 100);
    const [x, y] = pointAt(loop, v);
    const braking = v >= brakeFrom && v < brakeTo;
    out.push({ t, x, y, speed: braking ? 300 - (v - brakeFrom) : 300, brake: braking ? 1 : 0 });
  }
  return out;
}

test("joinSamples: car_data gets interpolated location, (0,0,0) dropped", () => {
  const start = "2026-01-01T00:00:00.000Z";
  const at = (ms: number) => new Date(Date.parse(start) + ms).toISOString();
  const rows = joinSamples(
    [
      { date: at(500), speed: 200, brake: 100 },
      { date: at(1500), speed: 210, brake: 0 },
      { date: at(9000), speed: 1, brake: 0 }, // outside location data
    ],
    [
      { date: at(0), x: 0, y: 0, z: 1 },
      { date: at(1000), x: 100, y: 0, z: 1 },
      { date: at(1200), x: 0, y: 0, z: 0 },
      { date: at(2000), x: 200, y: 0, z: 1 },
    ],
    start,
  );
  assert.equal(rows.length, 2);
  assert.deepEqual([rows[0].t, rows[0].x, rows[0].brake], [500, 50, 1]);
  assert.deepEqual([rows[1].x, rows[1].brake], [150, 0]);
});

test("binLap: values per bin, lap starting before the line is unwrapped", () => {
  const loop = resampleLoop(RECT, 100);
  const lap = binLap(loop, sampleLap(800, 1000, -100), 30)!;
  assert.ok(lap);
  assert.equal(lap.brake.length, 30);
  assert.equal(lap.brake[8], 1); // bin centre 850
  assert.equal(lap.brake[9], 1);
  assert.equal(lap.brake[10], 0);
  assert.equal(lap.brake[0], 0);
  assert.ok(lap.brake.every(Number.isFinite), "every bin covered");
  assert.equal(Math.round(lap.speed[8]), 250);
  assert.ok(lap.decel[8] > 0, "slowing down");
});

test("aggregateLaps: share, mean speed, NaN ignored", () => {
  const a: BinnedLap = { speed: [300, 200, NaN], brake: [0, 1, NaN], decel: [0, 30, NaN] };
  const b: BinnedLap = { speed: [280, 100, 90], brake: [0, 0, 1], decel: [2, 10, 20] };
  const agg = aggregateLaps([a, b], 3);
  assert.deepEqual(agg.count, [2, 2, 1]);
  assert.deepEqual(agg.share, [0, 0.5, 1]);
  assert.deepEqual(agg.speed, [290, 150, 90]);
  assert.deepEqual(agg.decel, [1, 20, 20]);
});

test("brakeZones: runs above threshold, entry/min speed, drivers, ranking", () => {
  const loop = resampleLoop(RECT, 100);
  const corners = cornerPositions(loop, [
    { number: 1, x: 1000, y: 0 },
    { number: 2, x: 0, y: 500 },
  ]);
  // Örnek: three cars, two brake for T1 (700–1000), all three for T2 (2300–2500, smaller drop).
  const laps = [0, 1, 2].map((i) => {
    const speed: number[] = [], brake: number[] = [], decel: number[] = [];
    for (let b = 0; b < 30; b++) {
      const s = b * 100 + 50;
      const t1 = i < 2 && s >= 700 && s < 1000;
      const t2 = s >= 2300 && s < 2500;
      brake.push(t1 || t2 ? 1 : 0);
      speed.push(t1 ? 300 - (s - 700) / 1.5 : s >= 1000 && s < 1100 ? 100 : t2 ? 250 - (s - 2300) / 4 : s >= 2500 && s < 2600 ? 200 : 300);
      decel.push(t1 || t2 ? 40 : 0);
    }
    return { speed, brake, decel };
  });
  const agg = aggregateLaps(laps, 30);
  const zones = brakeZones(agg, laps, 3000, corners, { threshold: 0.5, minBins: 2 });
  assert.equal(zones.length, 2);
  const [z1, z2] = zones;
  assert.equal(z1.rank, 1);
  assert.equal(z1.corner, "T1");
  assert.equal(z1.drivers, 2);
  assert.ok(z1.entry - z1.min > z2.entry - z2.min);
  assert.equal(z2.corner, "T2");
  assert.equal(z2.drivers, 3);
  assert.equal(z1.peakG, 2.7); // mean over all three cars: (40 + 40 + 0) / 3 m/s²
});

test("brakeZones: a zone across the line stays whole; nothing on/always on → none", () => {
  const n = 10;
  const share = [1, 1, 0, 0, 0, 0, 0, 0, 0, 1];
  const agg = { bins: n, count: Array(n).fill(1), share, speed: Array(n).fill(200), decel: Array(n).fill(10) };
  const zones = brakeZones(agg, [], 1000, []);
  assert.equal(zones.length, 1);
  assert.equal(zones[0].from, 900);
  assert.equal(zones[0].to, 200);
  assert.equal(brakeZones({ ...agg, share: Array(n).fill(0) }, [], 1000, []).length, 0);
  assert.equal(brakeZones({ ...agg, share: Array(n).fill(1) }, [], 1000, []).length, 0);
});

test("groupPasses: counts by corner, most first", () => {
  const p = (corner: string | null, lap: number): PlacedPass => ({ t: 0, lap, by: 1, on: 2, byCode: "AAA", onCode: "BBB", s: 0, x: 0, y: 0, corner });
  const corners = [{ label: "T1", s: 10 }, { label: "T5", s: 50 }];
  const g = groupPasses([p("T5", 3), p("T1", 4), p("T5", 9), { ...p(null, 2), s: 99 }], corners);
  assert.deepEqual(g.map((x) => [x.corner, x.count]), [["T5", 2], ["T1", 1], ["Pist", 1]]);
  assert.deepEqual(g[0].laps, [3, 9]);
});

test("inPit and positionGains (örnek running order)", () => {
  assert.equal(inPit([[100_000, 120_000]], 97_000), true);
  assert.equal(inPit([[100_000, 120_000]], 130_000), false);
  const gains = positionGains([
    { number: 1, pos: [[0, 2], [5_000, 1]] },
    { number: 2, pos: [[0, 1], [5_000, 2]] },
    { number: 3, pos: [[0, 3]] },
  ]);
  assert.deepEqual(gains, [{ t: 5_000, by: 1, on: 2 }]);
});

test("heatColor and smoothLoop", () => {
  assert.equal(heatColor(0), "rgb(47, 211, 192)");
  assert.equal(heatColor(0.5), "rgb(255, 176, 32)");
  assert.equal(heatColor(2), "rgb(255, 59, 48)");
  assert.deepEqual(smoothLoop([3, 0, 0, 0], 1), [1, 1, 0, 1]);
  assert.deepEqual(smoothLoop([NaN, 2, 4], 0).slice(1), [2, 4]);
});
