// Run: npx tsx --test src/features/session-summary/lib/summary.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSessionSummary, countRedFlags, summaryToNoteDoc, type SummaryResult } from "./summary";

// Sample results for tests only (örnek), not real race data.
const base = { team: "Takım", grid: null, status: null, laps: null, bestLapMs: null, q1Ms: null, q2Ms: null, q3Ms: null };
const r = (driverId: string, position: number | null, extra: Partial<SummaryResult> = {}): SummaryResult => ({
  ...base,
  driverId,
  name: driverId.toUpperCase(),
  position,
  ...extra,
});

test("race: winner, podium, fastest lap, gainer, retirements, safety car", () => {
  const s = buildSessionSummary(
    "race",
    [
      r("a", 1, { grid: 3, laps: 57, bestLapMs: 92_100 }),
      r("b", 2, { grid: 1, laps: 57, bestLapMs: 91_900 }),
      r("c", 3, { grid: 12, laps: 57 }),
      r("d", null, { grid: 5, status: "Accident", laps: 20 }),
    ],
    [
      { lap_number: 21, category: "SafetyCar", flag: null, message: "SAFETY CAR DEPLOYED" },
      { lap_number: 24, category: "SafetyCar", flag: null, message: "SAFETY CAR IN THIS LAP" },
    ],
  )!;
  assert.deepEqual(s.lines, [
    "Kazanan: A (Takım), 3. sıradan başladı.",
    "Podyum: A, B, C.",
    "En hızlı tur: B · 1:31.900.",
    "En çok yükselen: C, 12. sıradan 3. sıraya (+9).",
    "Klasmana giremeyen 1 pilot: D (kaza).",
    "Güvenlik aracı: tur 21–24.",
  ]);
  assert.deepEqual(s.driverIds.sort(), ["a", "b", "c"]);
});

test("qualifying: pole gap and elimination stages come from the data", () => {
  const s = buildSessionSummary(
    "qualifying",
    [
      r("a", 1, { q1Ms: 90_500, q2Ms: 90_200, q3Ms: 90_000 }),
      r("b", 2, { q1Ms: 90_600, q2Ms: 90_300, q3Ms: 90_123 }),
      r("c", 10, { q1Ms: 90_650, q2Ms: 90_350 }), // in Q3 without a Q3 time
      r("e", 11, { q1Ms: 90_700, q2Ms: 90_400 }),
      r("d", 17, { q1Ms: 91_000 }),
    ],
    [{ lap_number: null, category: "Flag", flag: "RED", scope: "Track", message: "RED FLAG" }],
  )!;
  assert.equal(s.lines[0], "Pole: A (Takım) · 1:30.000, ikinci B +0,123 sn.");
  assert.ok(s.lines.includes("2. bölümde elenenler: E."));
  assert.ok(s.lines.includes("1. bölümde elenenler: D."));
  assert.equal(s.lines.at(-1), "1 kırmızı bayrak.");
});

test("practice: fastest and gaps; unknown race control leaves the event line out", () => {
  const s = buildSessionSummary("practice", [r("a", null, { bestLapMs: 80_000 }), r("b", null, { bestLapMs: 80_250 })], null)!;
  assert.deepEqual(s.lines, ["En hızlı: A (Takım) · 1:20.000; ardından B +0,250 sn."]);
});

test("no results → no draft; sector red flags are not stoppages", () => {
  assert.equal(buildSessionSummary("race", [], []), null);
  assert.equal(countRedFlags([{ lap_number: 3, category: "Flag", flag: "RED", scope: "Sector", message: "x" }]), 0);
});

test("draft document is a bullet list plus an empty line for the user", () => {
  const doc = summaryToNoteDoc({ lines: ["Bir.", "İki."], driverIds: [] });
  assert.equal(doc.content[0].type, "bulletList");
  assert.equal(doc.content[0].content?.length, 2);
  assert.equal(doc.content[1].type, "paragraph");
});
