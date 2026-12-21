import assert from "node:assert/strict";
import { test } from "node:test";
import {
  driverRounds,
  driverStandings,
  finishText,
  formatPoints,
  isDnf,
  leaderSeries,
  summarize,
  teammateDuels,
  teamRounds,
  teamStandings,
  type SeasonResult,
} from "./season";

// Synthetic season for tests only (örnek): two teams, four drivers, two rounds.
const r = (
  round: number,
  kind: SeasonResult["kind"],
  driverId: string,
  teamId: string,
  position: number | null,
  points = 0,
  extra: Partial<SeasonResult> = {},
): SeasonResult => ({ round, kind, driverId, teamId, position, grid: null, status: "Finished", points, ...extra });

const season: SeasonResult[] = [
  r(1, "QUALIFYING", "ornek_a", "takim_x", 1),
  r(1, "QUALIFYING", "ornek_b", "takim_x", 3),
  r(1, "QUALIFYING", "ornek_c", "takim_y", 2),
  r(1, "QUALIFYING", "ornek_d", "takim_y", 4),
  r(1, "RACE", "ornek_a", "takim_x", 1, 25, { grid: 1 }),
  r(1, "RACE", "ornek_b", "takim_x", 2, 18, { grid: 3 }),
  r(1, "RACE", "ornek_c", "takim_y", 3, 15, { grid: 2 }),
  r(1, "RACE", "ornek_d", "takim_y", null, 0, { grid: 4, status: "Accident" }),
  r(2, "SPRINT", "ornek_c", "takim_y", 1, 8),
  r(2, "QUALIFYING", "ornek_c", "takim_y", 1),
  r(2, "QUALIFYING", "ornek_a", "takim_x", 2),
  r(2, "RACE", "ornek_c", "takim_y", 1, 25, { grid: 1 }),
  r(2, "RACE", "ornek_a", "takim_x", 4, 12, { grid: 2 }),
  r(2, "RACE", "ornek_d", "takim_y", 2, 18, { grid: 5 }),
  r(2, "RACE", "ornek_b", "takim_x", 3, 15, { grid: 3 }),
];

test("driverStandings sums race + sprint points and counts wins, podiums, poles", () => {
  const t = driverStandings(season);
  assert.deepEqual(
    t.map((s) => [s.position, s.driverId, s.points, s.wins, s.podiums, s.poles]),
    [
      [1, "ornek_c", 48, 1, 2, 1],
      [2, "ornek_a", 37, 1, 1, 1],
      [3, "ornek_b", 33, 0, 2, 0],
      [4, "ornek_d", 18, 0, 1, 0],
    ],
  );
});

test("driverStandings breaks a points tie by countback", () => {
  const tie = [r(1, "RACE", "ornek_a", "takim_x", 2, 10), r(2, "RACE", "ornek_a", "takim_x", 2, 10), r(1, "RACE", "ornek_b", "takim_y", 1, 20)];
  assert.deepEqual(driverStandings(tie).map((s) => s.driverId), ["ornek_b", "ornek_a"]);
});

test("teamStandings adds both cars and ignores qualifying", () => {
  assert.deepEqual(
    teamStandings(season).map((s) => [s.teamId, s.points, s.wins]),
    [
      ["takim_x", 70, 1],
      ["takim_y", 66, 1],
    ],
  );
});

test("isDnf: unclassified or a retirement status", () => {
  assert.equal(isDnf({ position: null, status: "Accident" }), true);
  assert.equal(isDnf({ position: 15, status: "Retired" }), true);
  assert.equal(isDnf({ position: 15, status: "+1 Lap" }), false);
  assert.equal(isDnf({ position: 3, status: "Finished" }), false);
  assert.equal(isDnf({ position: 12, status: "Lapped" }), false);
});

test("driverRounds and summarize give a driver's season", () => {
  const lines = driverRounds(season, "ornek_c");
  assert.deepEqual(
    lines.map((l) => [l.round, l.quali, l.race, l.sprint, l.points, l.total]),
    [
      [1, 2, 3, null, 15, 15],
      [2, 1, 1, 1, 33, 48],
    ],
  );
  const s = summarize(lines, season, "ornek_c");
  assert.equal(s.points, 48);
  assert.equal(s.wins, 1);
  assert.equal(s.poles, 1);
  assert.equal(s.sprintPoints, 8);
  assert.equal(s.positionsGained, -1);
  assert.equal(s.bestFinish, 1);
  assert.equal(s.avgQuali, 1.5);

  const d = summarize(driverRounds(season, "ornek_d"), season, "ornek_d");
  assert.equal(d.dnfs, 1);
  assert.equal(d.races, 2);
});

test("teammateDuels counts qualifying, races and points against each teammate", () => {
  const [duel] = teammateDuels(season, "ornek_a");
  assert.equal(duel.teammateId, "ornek_b");
  assert.deepEqual(duel.quali, [1, 0]);
  assert.deepEqual(duel.race, [1, 1]);
  assert.deepEqual(duel.points, [37, 33]);
});

test("teamRounds marks 1-2 finishes and keeps a running total", () => {
  const x = teamRounds(season, "takim_x");
  assert.deepEqual(x.map((t) => [t.round, t.points, t.total, t.oneTwo]), [
    [1, 43, 43, true],
    [2, 27, 70, false],
  ]);
  const y = teamRounds(season, "takim_y");
  assert.equal(y[0].cars.at(-1)?.dnf, true);
});

test("leaderSeries follows the champion's running total", () => {
  assert.deepEqual(leaderSeries(season, "driver"), { id: "ornek_c", series: [[1, 15], [2, 48]] });
  assert.equal(leaderSeries([], "team"), null);
});

test("text helpers", () => {
  assert.equal(finishText(3, false), "P3");
  assert.equal(finishText(null, true), "DNF");
  assert.equal(finishText(null, false), "—");
  assert.equal(formatPoints(2.5), "2,5");
  assert.equal(formatPoints(18), "18");
});
