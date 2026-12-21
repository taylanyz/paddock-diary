// Run: npx tsx --test src/features/ghost-car/lib/ghost.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildGhostLap,
  cleanSamples,
  cumulativeDistance,
  deltaAt,
  formatDelta,
  formatLapClock,
  fractionAt,
  interpolate,
  positionAt,
  timeAtFraction,
  type GhostSample,
} from "./ghost";

// Synthetic values for tests only (örnek), not real lap data.

/** A straight 1000-unit "lap" along x at constant speed, sampled every 100 ms, with 1 s margins. */
function straightLap(lapMs: number): GhostSample[] {
  const out: GhostSample[] = [];
  for (let t = -1000; t <= lapMs + 1000; t += 100) out.push([t, (1000 * t) / lapMs, 0]);
  return out;
}

test("cleanSamples drops (0,0,0), keeps the margin window, sorts and dedupes", () => {
  const start = "2026-01-01T00:00:00.000Z";
  const at = (ms: number) => new Date(Date.parse(start) + ms).toISOString();
  const rows = [
    { date: at(500), x: 10.4, y: 20.6, z: 1 },
    { date: at(-1500), x: 1, y: 1, z: 1 }, // before the margin
    { date: at(200), x: 0, y: 0, z: 0 }, // no position
    { date: at(-800), x: 5, y: 5, z: 1 },
    { date: at(500), x: 11, y: 21, z: 1 }, // duplicate instant
    { date: at(10_900), x: 7, y: 7, z: 1 },
    { date: at(11_100), x: 8, y: 8, z: 1 }, // after the margin
  ];
  assert.deepEqual(cleanSamples(rows, start, 10_000), [
    [-800, 5, 5],
    [500, 10, 21],
    [10_900, 7, 7],
  ]);
});

test("cumulativeDistance sums segment lengths", () => {
  assert.deepEqual(cumulativeDistance([[0, 0, 0], [1, 3, 4], [2, 3, 10]]), [0, 5, 11]);
});

test("interpolate is linear and clamps at the ends", () => {
  const xs = [0, 10, 20];
  const ys = [0, 100, 300];
  assert.equal(interpolate(xs, ys, 5), 50);
  assert.equal(interpolate(xs, ys, 15), 200);
  assert.equal(interpolate(xs, ys, -5), 0);
  assert.equal(interpolate(xs, ys, 99), 300);
  assert.ok(Number.isNaN(interpolate([], [], 1)));
});

test("buildGhostLap normalises distance to 0 at the start and 1 at the end", () => {
  const lap = buildGhostLap(straightLap(10_000), 10_000)!;
  assert.ok(lap);
  assert.equal(fractionAt(lap, 0), 0);
  assert.equal(fractionAt(lap, 10_000), 1);
  assert.ok(Math.abs(fractionAt(lap, 2_500) - 0.25) < 1e-9);
  assert.equal(buildGhostLap(straightLap(10_000).slice(0, 5), 10_000), null);
});

test("positionAt interpolates and waits at the line after the lap", () => {
  const lap = buildGhostLap(straightLap(10_000), 10_000)!;
  assert.deepEqual(positionAt(lap, 2_550), [255, 0]);
  assert.deepEqual(positionAt(lap, 12_000), positionAt(lap, 10_000));
  assert.deepEqual(positionAt(lap, -500), [0, 0]);
});

test("timeAtFraction inverts fractionAt", () => {
  const lap = buildGhostLap(straightLap(10_000), 10_000)!;
  for (const ms of [0, 1234, 5000, 9999, 10_000]) {
    assert.ok(Math.abs(timeAtFraction(lap, fractionAt(lap, ms)) - ms) < 1e-6, `at ${ms}`);
  }
});

test("deltaAt: the faster lap is ahead, and the gap settles at the lap time difference", () => {
  const a = buildGhostLap(straightLap(10_000), 10_000)!; // faster
  const b = buildGhostLap(straightLap(11_000), 11_000)!;
  // Halfway through A's lap, B needs 5.5 s to get there: A is 0.5 s ahead.
  assert.ok(Math.abs(deltaAt(a, b, 5_000) - 500) < 1e-6);
  assert.ok(Math.abs(deltaAt(b, a, 5_500) + 500) < 1e-6);
  assert.ok(Math.abs(deltaAt(a, b, 0)) < 1e-9);
  // After A finishes the gap is the final difference.
  assert.ok(Math.abs(deltaAt(a, b, 10_700) - 1_000) < 1e-6);
});

test("deltaAt is 0 at the start and exact at the end when samples miss t = 0 and t = ms", () => {
  const shifted = (lapMs: number) => straightLap(lapMs).map(([t, x, y]): GhostSample => [t + 50, x, y]);
  const a = buildGhostLap(shifted(10_000), 10_000)!;
  const b = buildGhostLap(shifted(10_200), 10_200)!;
  assert.ok(Math.abs(deltaAt(a, b, 0)) < 1e-6);
  assert.ok(Math.abs(deltaAt(a, b, 20_000) - 200) < 1e-6);
});

test("formatDelta names the car ahead with Turkish decimals", () => {
  assert.deepEqual(formatDelta(214, "VER", "PIA"), { leader: "VER", text: "+0,214 sn önde" });
  assert.deepEqual(formatDelta(-1500, "VER", "PIA"), { leader: "PIA", text: "+1,500 sn önde" });
  assert.deepEqual(formatDelta(0.2, "VER", "PIA"), { leader: null, text: "Eşit" });
});

test("formatLapClock", () => {
  assert.equal(formatLapClock(83_456), "1:23.456");
  assert.equal(formatLapClock(5_000), "0:05.000");
});
