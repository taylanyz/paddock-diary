// Run: npx tsx --test src/features/team-radio/lib/archive.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { driverLapAt, radioListIsStale } from "./archive";

// Synthetic values (örnek), not real race data.
const T = Date.parse("2026-01-01T13:00:00Z");
const iso = (s: number) => new Date(T + s * 1000).toISOString();
const laps = [
  { lap_number: 3, date_start: iso(190), lap_duration: 90 },
  { lap_number: 1, date_start: null, lap_duration: 100 }, // starts at 0
  { lap_number: 2, date_start: iso(100), lap_duration: 90 },
];

test("finds the lap, working out a missing first lap start", () => {
  assert.deepEqual(driverLapAt(laps, T + 50_000), { phase: "race", lap: 1 });
  assert.deepEqual(driverLapAt(laps, T + 100_000), { phase: "race", lap: 2 });
  assert.deepEqual(driverLapAt(laps, T + 200_000), { phase: "race", lap: 3 });
});

test("before the start and after the flag", () => {
  assert.deepEqual(driverLapAt(laps, T - 1000), { phase: "before", lap: null });
  assert.deepEqual(driverLapAt(laps, T + 281_000), { phase: "after", lap: null });
});

test("unknown rather than wrong when lap times are missing", () => {
  assert.equal(driverLapAt([], T), null);
  const noFirst = [
    { lap_number: 1, date_start: null, lap_duration: null },
    { lap_number: 2, date_start: iso(100), lap_duration: 90 },
  ];
  assert.equal(driverLapAt(noFirst, T + 50_000), null);
});

test("the season list is stale until six hours after the latest session start", () => {
  const start = new Date(T);
  assert.equal(radioListIsStale(new Date(T + 5 * 3_600_000), start), true);
  assert.equal(radioListIsStale(new Date(T + 7 * 3_600_000), start), false);
  assert.equal(radioListIsStale(new Date(T), null), false);
});
