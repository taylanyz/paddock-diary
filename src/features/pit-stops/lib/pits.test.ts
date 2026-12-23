// Run: npx tsx --test src/features/pit-stops/lib/pits.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Compound, Stint } from "@/features/race-story/lib/race";
import { compoundLaps, formatSec, rankTeams, strategies, summarizeStops, tyreStops, type RacePits } from "./pits";

// Synthetic values (örnek), not real race data.
const stint = (compound: Compound, fromLap: number, toLap: number): Stint => ({ compound, fromLap, toLap, ageAtStart: 0 });
const race = (round: number, teamId: string, secs: (number | null)[], stints: Stint[] = []): RacePits => ({
  round,
  driverId: `${teamId}-1`,
  teamId,
  raceLaps: 50,
  stints,
  stops: secs.map((stopSec, i) => ({ lap: 10 + i, stopSec })),
});

test("only visits followed by a new stint count, red flag waits do not", () => {
  const stints = [stint("MEDIUM", 1, 10), stint("HARD", 11, 30), stint("SOFT", 31, 50)];
  const pits = [
    { lap_number: 30, pit_duration: 1800, stop_duration: null }, // red flag
    { lap_number: 10, pit_duration: 22, stop_duration: 2.5 },
    { lap_number: 20, pit_duration: 16, stop_duration: null }, // drive-through
  ];
  assert.deepEqual(tyreStops(pits, stints), [{ lap: 10, stopSec: 2.5 }]);
  assert.deepEqual(tyreStops([{ lap_number: 10, pit_duration: 22 }], stints), [{ lap: 10, stopSec: null }]);
  // new stint numbered on the pit lap itself
  assert.deepEqual(tyreStops([{ lap_number: 31, pit_duration: 22, stop_duration: 3 }], stints), [{ lap: 31, stopSec: 3 }]);
  // no stint in the source: a normal stop counts, a 10 s stop-and-go does not
  assert.equal(tyreStops([{ lap_number: 40, pit_duration: 22, stop_duration: 2.8 }], stints).length, 1);
  assert.equal(tyreStops([{ lap_number: 40, pit_duration: 32, stop_duration: 10 }], stints).length, 0);
});

test("summary uses the median and keeps untimed stops in the count", () => {
  assert.deepEqual(summarizeStops([race(1, "a", [2.5, 20]), race(2, "a", [2.1, null])]), {
    stops: 4,
    timed: 3,
    typicalSec: 2.5,
    fastest: { sec: 2.1, round: 2, driverId: "a-1" },
  });
  assert.equal(summarizeStops([]).typicalSec, null);
});

test("teams are ranked by typical stop and share a rank when equal", () => {
  const rows = rankTeams([race(1, "a", [3]), race(1, "b", [2.4]), race(1, "c", [3, 3]), race(1, "d", [null]), race(1, "e", [4])]);
  assert.deepEqual(rows.map((r) => [r.teamId, r.rank]), [["b", 1], ["a", 2], ["c", 2], ["e", 4]]);
});

test("strategies group by compound order", () => {
  const mh = [stint("MEDIUM", 1, 20), stint("HARD", 21, 50)];
  const hm = [stint("HARD", 1, 30), stint("MEDIUM", 31, 50)];
  const races = [race(1, "a", [], mh), race(2, "a", [], hm), race(3, "a", [], mh), race(4, "a", [])];
  assert.deepEqual(strategies(races), [
    { compounds: ["MEDIUM", "HARD"], rounds: [1, 3] },
    { compounds: ["HARD", "MEDIUM"], rounds: [2] },
  ]);
  assert.deepEqual(compoundLaps(races), [{ compound: "HARD", laps: 90 }, { compound: "MEDIUM", laps: 60 }]);
});

test("seconds are written the Turkish way", () => {
  assert.deepEqual([2, 2.5, 2.85, 3.1500000000000004].map(formatSec), ["2,0", "2,5", "2,85", "3,15"]);
});
