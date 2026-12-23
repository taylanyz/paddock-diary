// Run: npx tsx --test src/features/race-story/lib/race.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { driverStints, gapsToLeader, trackStatusPeriods, type LapRow } from "./race";

// Synthetic rows for tests only (örnek), not real race data.
const T0 = Date.parse("2026-03-08T04:00:00Z");
const lapRows = (no: number, lapTimes: number[], offset = 0): LapRow[] => {
  let t = T0 + offset * 1000;
  return lapTimes.map((d, i) => {
    const row = { driver_number: no, lap_number: i + 1, date_start: new Date(t).toISOString(), lap_duration: d };
    t += d * 1000;
    return row;
  });
};

test("gapsToLeader measures each car against the first to finish the lap", () => {
  const { laps, gaps } = gapsToLeader([
    ...lapRows(1, [90, 90, 90]),
    ...lapRows(2, [91, 89, 89], 0.5), // passes car 1 on lap 3
    ...lapRows(3, [92, 92]), // retires after lap 2
  ]);
  assert.deepEqual(laps, [1, 2, 3]);
  assert.deepEqual(gaps.get(1), [0, 0, 0.5]);
  assert.deepEqual(gaps.get(2), [1.5, 0.5, 0]);
  assert.deepEqual(gaps.get(3), [2, 4, null]);
});

test("gapsToLeader uses the next lap start when a duration is missing", () => {
  const rows = lapRows(7, [90, 90]);
  rows[0].lap_duration = null;
  const { gaps } = gapsToLeader([...rows, ...lapRows(8, [91, 90])]);
  assert.deepEqual(gaps.get(8), [1, 1]);
});

test("trackStatusPeriods pairs deploy and end messages", () => {
  const msg = (lap: number, category: string, message: string, flag: string | null = null) => ({
    lap_number: lap,
    category,
    message,
    flag,
    scope: "Track",
  });
  const periods = trackStatusPeriods(
    [
      msg(12, "SafetyCar", "VSC DEPLOYED"),
      msg(14, "SafetyCar", "VSC ENDING"),
      msg(20, "SafetyCar", "SAFETY CAR DEPLOYED"),
      msg(23, "SafetyCar", "SAFETY CAR IN THIS LAP"),
      msg(30, "Flag", "RED FLAG", "RED"),
      msg(31, "Flag", "GREEN LIGHT - PIT EXIT OPEN", "GREEN"),
      msg(50, "SafetyCar", "SAFETY CAR DEPLOYED"),
    ],
    58,
  );
  assert.deepEqual(periods, [
    { kind: "VSC", fromLap: 12, toLap: 14 },
    { kind: "SC", fromLap: 20, toLap: 23 },
    { kind: "RED", fromLap: 30, toLap: 31 },
    { kind: "SC", fromLap: 50, toLap: 58 },
  ]);
});

test("driverStints fills open lap bounds and normalises compounds", () => {
  const stints = driverStints(
    [
      { stint_number: 2, lap_start: 18, lap_end: null, compound: "hard", tyre_age_at_start: 0 },
      { stint_number: 1, lap_start: 1, lap_end: 17, compound: "MEDIUM", tyre_age_at_start: 3 },
      { stint_number: 3, lap_start: 45, lap_end: 58, compound: null, tyre_age_at_start: null },
    ],
    58,
  );
  assert.deepEqual(stints, [
    { fromLap: 1, toLap: 17, compound: "MEDIUM", ageAtStart: 3 },
    { fromLap: 18, toLap: 44, compound: "HARD", ageAtStart: 0 },
    { fromLap: 45, toLap: 58, compound: "UNKNOWN", ageAtStart: null },
  ]);
});

test("driverStints drops tyres that were swapped on the grid", () => {
  const row = { tyre_age_at_start: 0 };
  const stints = driverStints(
    [
      { ...row, stint_number: 1, lap_start: 1, lap_end: 1, compound: "INTERMEDIATE" },
      { ...row, stint_number: 2, lap_start: 1, lap_end: 11, compound: "MEDIUM" },
    ],
    11,
  );
  assert.deepEqual(stints, [{ fromLap: 1, toLap: 11, compound: "MEDIUM", ageAtStart: 0 }]);
});
