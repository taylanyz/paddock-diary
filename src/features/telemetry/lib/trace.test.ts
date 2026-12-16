// Run: npx tsx --test src/features/telemetry/lib/trace.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { alignLaps, buildLapTrace, timedLaps, type CarSample } from "./trace";

// Synthetic samples for tests only (örnek), not real telemetry.
const START = "2026-03-07T15:00:00.000Z";
function samples(seconds: number, speedAt: (t: number) => number, hz = 4): CarSample[] {
  const out: CarSample[] = [];
  for (let t = 0.1; t < seconds; t += 1 / hz) {
    out.push({
      date: new Date(Date.parse(START) + t * 1000).toISOString(),
      speed: speedAt(t),
      throttle: 100,
      brake: t > 10 && t < 12 ? 100 : 0,
      n_gear: t < 5 ? 3 : 7,
    });
  }
  return out;
}

test("timedLaps skips untimed laps and prefers non-pit-out laps", () => {
  const { laps, fastest } = timedLaps([
    { lap_number: 1, lap_duration: null, date_start: null },
    { lap_number: 2, lap_duration: 80.1, date_start: START, is_pit_out_lap: true },
    { lap_number: 3, lap_duration: 90.5, date_start: START },
    { lap_number: 4, lap_duration: 89.9, date_start: START },
  ]);
  assert.deepEqual(laps.map((l) => l.lap), [2, 3, 4]);
  assert.equal(fastest, 4);
  assert.equal(laps[2].ms, 89_900);
});

test("buildLapTrace integrates distance and scales it to the circuit length", () => {
  // 30 s at a constant 180 km/h = 50 m/s → 1500 m.
  const raw = buildLapTrace(samples(30, () => 180), { lap: 5, ms: 30_000, start: START });
  assert.ok(raw);
  assert.equal(raw.t[0], 0);
  assert.equal(raw.t[raw.t.length - 1], 30);
  assert.ok(Math.abs(raw.d[raw.d.length - 1] - 1500) < 1, `got ${raw.d[raw.d.length - 1]}`);
  assert.deepEqual([...new Set(raw.brake)].sort(), [0, 1]);

  const scaled = buildLapTrace(samples(30, () => 180), { lap: 5, ms: 30_000, start: START }, 1450);
  assert.ok(scaled);
  assert.ok(Math.abs(scaled.d[scaled.d.length - 1] - 1450) < 1e-6);
});

test("buildLapTrace returns null without enough samples", () => {
  assert.equal(buildLapTrace(samples(1, () => 100), { lap: 1, ms: 1_000, start: START }), null);
});

test("alignLaps resamples both laps and computes the time delta", () => {
  const a = buildLapTrace(samples(30, () => 180), { lap: 1, ms: 30_000, start: START }, 1500)!;
  const b = buildLapTrace(samples(31, () => 1500 / 31 * 3.6), { lap: 1, ms: 31_000, start: START }, 1500)!;
  const al = alignLaps(a, b, 5);
  assert.equal(al.x[0], 0);
  assert.equal(al.x[al.x.length - 1], 1500);
  assert.equal(al.a.speed.length, al.x.length);
  assert.equal(al.delta[0], 0);
  // B loses time linearly: one second over the lap, half a second at half distance.
  assert.ok(Math.abs(al.delta[al.delta.length - 1] - 1) < 0.01);
  const mid = al.x.indexOf(750);
  assert.ok(Math.abs(al.delta[mid] - 0.5) < 0.02, `got ${al.delta[mid]}`);
  // Gear is held, never interpolated.
  assert.ok(al.a.gear.every((g) => g === 3 || g === 7));
});
