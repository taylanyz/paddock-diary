// Run: npx tsx --test src/features/track-map/*.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cleanSamples,
  loopLength,
  perpendicularAt,
  pickCleanLap,
  project,
  samplesInLap,
  simplify,
  toPath,
  type LapRow,
} from "./geometry";
import { parseMultiviewer } from "./corners";
import type { TrackPoint } from "./types";

// Synthetic test shape (an ellipse), not real track data.
function ellipse(n: number, rx = 4000, ry = 2000): TrackPoint[] {
  return Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    return [Math.round(rx * Math.cos(t)), Math.round(ry * Math.sin(t)), 0];
  });
}

test("pickCleanLap skips lap 1, pit-out and untimed laps, takes the fastest", () => {
  const laps: LapRow[] = [
    { driver_number: 1, lap_number: 1, date_start: "2026-01-01T00:00:00Z", lap_duration: 80, is_pit_out_lap: false },
    { driver_number: 2, lap_number: 5, date_start: "2026-01-01T00:10:00Z", lap_duration: 85, is_pit_out_lap: true },
    { driver_number: 3, lap_number: 6, date_start: null, lap_duration: 84, is_pit_out_lap: false },
    { driver_number: 4, lap_number: 7, date_start: "2026-01-01T00:12:00Z", lap_duration: 92, is_pit_out_lap: false },
    { driver_number: 5, lap_number: 8, date_start: "2026-01-01T00:14:00Z", lap_duration: 90.5, is_pit_out_lap: null },
  ];
  assert.equal(pickCleanLap(laps)?.driver_number, 5);
  assert.equal(pickCleanLap([]), null);
});

test("samplesInLap keeps only the window, sorted", () => {
  const s = [
    { date: "2026-01-01T00:00:03Z", x: 3, y: 0, z: 0 },
    { date: "2026-01-01T00:00:01Z", x: 1, y: 0, z: 0 },
    { date: "2026-01-01T00:00:09Z", x: 9, y: 0, z: 0 },
  ];
  const r = samplesInLap(s, "2026-01-01T00:00:00Z", 5);
  assert.deepEqual(r.map((p) => p.x), [1, 3]);
});

test("cleanSamples drops zero glitches and duplicates", () => {
  const r = cleanSamples([
    { date: "", x: 1, y: 1, z: 5 },
    { date: "", x: 1, y: 1, z: 5 },
    { date: "", x: 0, y: 0, z: 0 },
    { date: "", x: 2, y: 1, z: 6 },
  ]);
  assert.deepEqual(r, [[1, 1, 5], [2, 1, 6]]);
});

test("simplify removes collinear points and keeps the shape", () => {
  const line: TrackPoint[] = Array.from({ length: 100 }, (_, i) => [i, 0, i]);
  assert.deepEqual(simplify(line, 0.5), [[0, 0, 0], [99, 0, 99]]);

  const e = ellipse(2000);
  const s = simplify(e, 5);
  assert.ok(s.length < e.length / 4, `expected big reduction, got ${s.length}`);
  const rel = Math.abs(loopLength(s) - loopLength(e)) / loopLength(e);
  assert.ok(rel < 0.005, `loop length drift ${rel}`);
});

test("project fits into the box, keeps aspect ratio and flips y", () => {
  const p = project(ellipse(400), [], 0, 1000, 50);
  assert.ok(Math.abs(p.width - 1000) < 1);
  assert.ok(Math.abs(p.height - (50 * 2 + 900 / 2)) < 2);
  for (const [x, y] of p.points) {
    assert.ok(x >= 49.9 && x <= p.width + 0.1 && y >= 49.9 && y <= p.height + 0.1);
  }
  // Point at angle 90° (top in track frame, y up) must be near the top in SVG.
  assert.ok(p.points[100][1] < p.height / 2);
});

test("project rotates corners with the track", () => {
  const corner = { number: 1, letter: "", x: 4000, y: 0, angle: 0 };
  const p = project(ellipse(400), [corner], 90, 1000, 50, 10);
  // After +90° the rightmost point goes to the top.
  assert.ok(p.corners[0].sy < 60);
  assert.ok(p.corners[0].ly < p.corners[0].sy); // label pushed outward (up)
});

test("toPath and perpendicularAt", () => {
  assert.equal(toPath([[0, 0], [10, 0.04]]), "M0 0 L10 0 Z");
  const [x1, y1, x2, y2] = perpendicularAt([[0, 0], [10, 0]], 0, 5);
  assert.deepEqual([x1, y1, x2, y2].map((v) => Math.round(v) + 0), [0, -5, 0, 5]);
});

test("parseMultiviewer reads corners and rotation, ignores malformed rows", () => {
  const r = parseMultiviewer({
    rotation: 92,
    corners: [
      { number: 1, letter: "", angle: 10, trackPosition: { x: 5, y: 6 } },
      { number: 2 },
    ],
  });
  assert.equal(r.rotation, 92);
  assert.deepEqual(r.corners, [{ number: 1, letter: "", x: 5, y: 6, angle: 10 }]);
});
