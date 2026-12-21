// Run: npx tsx --test src/features/predictions/lib/scoring.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  formatPoints,
  isLate,
  isLocked,
  outcomeFor,
  rate,
  scoreWeekend,
  seasonAccuracy,
  validatePicks,
  type Actuals,
} from "./scoring";

// Synthetic values for tests only (örnek), not real race data.
const actuals: Actuals = {
  pole: "ornek_a",
  podium: ["ornek_b", "ornek_a", "ornek_c"],
};
const quali = new Date("2026-01-10T14:00:00Z");
const race = new Date("2026-01-11T14:00:00Z");
const starts = { QUALIFYING: quali, RACE: race };
const before = new Date("2026-01-09T10:00:00Z");

test("outcomeFor: exact, partial (podium wrong spot), miss, pending, empty", () => {
  assert.equal(outcomeFor("P1", "ornek_b", actuals), "hit");
  assert.equal(outcomeFor("P1", "ornek_a", actuals), "partial");
  assert.equal(outcomeFor("P3", "ornek_z", actuals), "miss");
  assert.equal(outcomeFor("POLE", "ornek_a", actuals), "hit");
  // pole has no "partial": a podium driver is just a miss
  assert.equal(outcomeFor("POLE", "ornek_b", actuals), "miss");
  assert.equal(outcomeFor("P1", "ornek_b", { pole: null, podium: [null, null, null] }), "pending");
  assert.equal(outcomeFor("P2", null, actuals), "empty");
});

test("isLate / isLocked compare against the session start", () => {
  assert.equal(isLate(before, quali), false);
  assert.equal(isLate(new Date("2026-01-10T14:00:01Z"), quali), true);
  assert.equal(isLate(new Date(), null), false); // no start time known: never late
  assert.equal(isLocked(quali, new Date("2026-01-10T13:59:59Z")), false);
  assert.equal(isLocked(quali, quali), true);
  assert.equal(isLocked(null, new Date()), false);
});

test("scoreWeekend: 1 per exact, 0.5 per podium partial, late picks out of onTimeScore", () => {
  const w = scoreWeekend(
    [
      { kind: "POLE", driverId: "ornek_a", createdAt: before }, // hit, on time
      { kind: "P1", driverId: "ornek_a", createdAt: before }, // partial
      {
        kind: "P2",
        driverId: "ornek_a",
        createdAt: new Date("2026-01-11T15:00:00Z"),
      }, // hit, late
      { kind: "P3", driverId: "ornek_z", createdAt: before }, // miss
    ],
    actuals,
    starts,
  );
  assert.deepEqual(
    w.picks.map((p) => [p.kind, p.outcome, p.late]),
    [
      ["POLE", "hit", false],
      ["P1", "partial", false],
      ["P2", "hit", true],
      ["P3", "miss", false],
    ],
  );
  assert.equal(w.score, 2.5);
  assert.equal(w.onTimeScore, 1.5);
  assert.equal(w.decided, 4);
});

test("a pole pick after qualifying but before the race is late; a P1 pick then is not", () => {
  const between = new Date("2026-01-10T18:00:00Z");
  const w = scoreWeekend(
    [
      { kind: "POLE", driverId: "ornek_a", createdAt: between },
      { kind: "P1", driverId: "ornek_b", createdAt: between },
    ],
    actuals,
    starts,
  );
  assert.equal(w.picks[0].late, true);
  assert.equal(w.picks[1].late, false);
});

test("seasonAccuracy counts pole, winner and exact podium spots, on time vs all", () => {
  const late = new Date("2026-02-01T00:00:00Z");
  const w1 = scoreWeekend(
    [
      { kind: "POLE", driverId: "ornek_a", createdAt: before },
      { kind: "P1", driverId: "ornek_b", createdAt: before },
      { kind: "P2", driverId: "ornek_c", createdAt: before }, // partial: not a hit
    ],
    actuals,
    starts,
  );
  const w2 = scoreWeekend([{ kind: "P1", driverId: "ornek_b", createdAt: late }], actuals, starts);
  const pending = scoreWeekend(
    [{ kind: "POLE", driverId: "ornek_a", createdAt: before }],
    { pole: null, podium: [null, null, null] },
    starts,
  );
  const none = scoreWeekend([], actuals, starts);

  const s = seasonAccuracy([w1, w2, pending, none]);
  assert.deepEqual(s.pole, {
    onTime: { hits: 1, total: 1 },
    all: { hits: 1, total: 1 },
  });
  assert.deepEqual(s.winner, {
    onTime: { hits: 1, total: 1 },
    all: { hits: 2, total: 2 },
  });
  assert.deepEqual(s.podium, {
    onTime: { hits: 1, total: 2 },
    all: { hits: 2, total: 3 },
  });
  assert.equal(s.weekends, 3);
  assert.equal(s.lateCount, 1);
  assert.deepEqual(s.points, { onTime: 2.5, all: 3.5 });
});

test("validatePicks: empty → null, bad id rejected, duplicate podium rejected", () => {
  assert.deepEqual(validatePicks({ POLE: "ornek_a", P1: "", P2: null }), {
    POLE: "ornek_a",
    P1: null,
    P2: null,
    P3: null,
  });
  // the pole sitter may also be picked for the podium
  assert.equal(validatePicks({ POLE: "ornek_a", P1: "ornek_a" }).P1, "ornek_a");
  assert.throws(() => validatePicks({ P1: "x y" }));
  assert.throws(() => validatePicks({ P1: "ornek_a", P3: "ornek_a" }), /aynı pilotu/);
  assert.throws(() => validatePicks(null));
});

test("formatPoints and rate", () => {
  assert.equal(formatPoints(2.5), "2,5");
  assert.equal(formatPoints(3), "3");
  assert.equal(rate({ hits: 1, total: 3 }), 33);
  assert.equal(rate({ hits: 0, total: 0 }), null);
});
