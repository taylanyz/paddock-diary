// Run: npx tsx --test src/features/team-radio/lib/radio.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { clipLap, clipsBetween, clipsUpTo, filterByNumbers, toClips, UNKNOWN_COLOR, type RadioCar } from "./radio";

// Synthetic values for tests only (örnek), not real race data.
const cars: RadioCar[] = [
  { number: 1, driverId: "ornek_a", code: "AAA", name: "Örnek A", color: "#112233" },
  { number: 44, driverId: "ornek_b", code: "BBB", name: "Örnek B", color: "#445566" },
];
const url = (n: number) => `https://livetiming.formula1.com/static/ornek/radio_${n}.mp3`;

test("toClips maps car numbers to drivers, sorts by time and keeps unknown cars", () => {
  const clips = toClips(
    [
      { driver_number: 44, date: "2026-12-06T13:10:00.000Z", recording_url: url(2) },
      { driver_number: 1, date: "2026-12-06T13:05:00.000Z", recording_url: url(1) },
      { driver_number: 99, date: "2026-12-06T13:20:00+00:00", recording_url: url(3) },
      { driver_number: 1, date: "not a date", recording_url: url(4) },
      { driver_number: 1, date: "2026-12-06T13:21:00Z", recording_url: "" },
    ],
    cars,
  );
  assert.deepEqual(
    clips.map((c) => [c.code, c.driverId, c.url]),
    [
      ["AAA", "ornek_a", url(1)],
      ["BBB", "ornek_b", url(2)],
      ["#99", null, url(3)],
    ],
  );
  assert.equal(clips[0].at, Date.parse("2026-12-06T13:05:00.000Z"));
  assert.equal(clips[2].color, UNKNOWN_COLOR);
});

const timed = [
  { t: 1_000, number: 1 },
  { t: 5_000, number: 44 },
  { t: 9_000, number: 1 },
  { t: 12_000, number: 44 },
];

test("clipsUpTo returns the newest clips at or before a time, newest first", () => {
  assert.deepEqual(clipsUpTo(timed, 9_000, 5).map((c) => c.t), [9_000, 5_000, 1_000]);
  assert.deepEqual(clipsUpTo(timed, 9_000, 2).map((c) => c.t), [9_000, 5_000]);
  assert.deepEqual(clipsUpTo(timed, 500, 3), []);
  assert.deepEqual(clipsUpTo(timed, Infinity, 1).map((c) => c.t), [12_000]);
});

test("filterByNumbers keeps selected cars, or everything when nothing is selected", () => {
  assert.deepEqual(filterByNumbers(timed, [44]).map((c) => c.t), [5_000, 12_000]);
  assert.equal(filterByNumbers(timed, []).length, 4);
  assert.deepEqual(filterByNumbers(timed, [7]), []);
});

test("clipsBetween is exclusive at the start and inclusive at the end", () => {
  assert.deepEqual(clipsBetween(timed, 1_000, 9_000).map((c) => c.t), [5_000, 9_000]);
  assert.deepEqual(clipsBetween(timed, 9_000, 9_400), []);
});

test("clipLap is 0 before the start, then the leader's lap", () => {
  const leaderLaps = [10_000, 100_000, 190_000];
  assert.equal(clipLap(leaderLaps, 5_000), 0);
  assert.equal(clipLap(leaderLaps, 10_000), 1);
  assert.equal(clipLap(leaderLaps, 150_000), 2);
  assert.equal(clipLap(leaderLaps, 999_000), 3);
});
