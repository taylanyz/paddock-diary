// Run: npx tsx --test src/features/pace/lib/pace.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { axisLimit, cleanLaps, formatGap, median, qualiGap, racePace, summarizeGaps, type PaceLap } from "./pace";

// Synthetic values (örnek), not real race data.
const q = (q1Ms: number | null, q2Ms: number | null, q3Ms: number | null) => ({ q1Ms, q2Ms, q3Ms });
const run = (n: number, sec: number): PaceLap[] =>
  Array.from({ length: n }, (_, i) => ({ lap_number: i + 1, lap_duration: sec, is_pit_out_lap: false }));

test("qualifying uses the last segment both took part in", () => {
  assert.deepEqual(qualiGap(q(91000, 90000, 89000), q(91200, 90100, 89250)), {
    segment: "Q3",
    ownMs: 89000,
    mateMs: 89250,
    gapMs: 250,
  });
  assert.equal(qualiGap(q(91000, 90000, 89000), q(91200, 89900, null))?.gapMs, -100);
  assert.equal(qualiGap(q(91000, null, null), q(null, null, null)), null);
});

test("clean laps leave out lap 1, pit laps, neutral laps and very slow laps", () => {
  const laps = run(12, 90);
  laps[5].is_pit_out_lap = true; // lap 6 out, lap 5 in
  laps[10].lap_duration = 99; // lap 11: +10%
  laps[11].lap_duration = null;
  const clean = cleanLaps(laps, [{ fromLap: 8, toLap: 9 }]);
  assert.deepEqual([...clean.keys()], [2, 3, 4, 7, 10]);
  assert.equal(clean.get(2), 90000);
  assert.equal(cleanLaps([], []).size, 0);
});

test("race pace compares shared laps only", () => {
  const own = cleanLaps(run(20, 90), []);
  const mate = cleanLaps(run(15, 90.3), []);
  assert.deepEqual(racePace(own, mate), { laps: 14, ownMs: 90000, mateMs: 90300, gapMs: 300 });
  assert.equal(racePace(own, cleanLaps(run(9, 90), [])), null);
});

test("summary counts who was faster and takes the median", () => {
  assert.deepEqual(summarizeGaps([100, null, -50, 300, 0]), { typicalMs: 50, faster: 2, slower: 1, count: 4 });
  assert.equal(summarizeGaps([null, undefined]), null);
  assert.equal(median([]), null);
});

test("gaps are shown without a sign", () => assert.equal(formatGap(-123), "0,123"));

test("one freak gap does not set the chart scale", () => {
  assert.equal(axisLimit([100, -150, 480, 1900]), 500);
  assert.equal(axisLimit([50, -90]), 100);
  assert.equal(axisLimit([]), 100);
});
