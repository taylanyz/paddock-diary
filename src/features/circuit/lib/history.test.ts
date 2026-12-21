// Run: npx tsx --test src/features/circuit/lib/history.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import type { JRace, JResult } from "@/server/ingest/jolpica";
import {
  buildPodiums,
  buildPoles,
  buildRecords,
  byDriver,
  byTeam,
  distinctYears,
  fastestRaceLap,
  flattenRaces,
  historyState,
  incidentsFromRaceControl,
  incidentsFromResults,
  missingYears,
  parseLapTime,
  parsePenalty,
  retirementYears,
  yearsStrip,
} from "./history";

// Synthetic data for tests only (örnek): fictional drivers "Örnek A/B/C".
const drv = (id: string) => ({ driverId: id, givenName: "Örnek", familyName: id.toUpperCase(), code: id.slice(0, 3).toUpperCase() });
const team = (id: string) => ({ constructorId: id, name: `Takım ${id}` });

function result(driver: string, teamId: string, extra: Partial<JResult> = {}): JResult {
  return { Driver: drv(driver), Constructor: team(teamId), position: "1", grid: "1", laps: "57", status: "Finished", ...extra };
}

function race(season: number, round: number, results: JResult[] = []): JRace {
  return {
    season: String(season),
    round: String(round),
    raceName: "Örnek Grand Prix",
    date: `${season}-03-01`,
    Circuit: { circuitId: "ornek", circuitName: "Örnek Pist" },
    Results: results,
  };
}

test("parseLapTime handles m:ss.mmm and ss.mmm", () => {
  assert.equal(parseLapTime("1:31.447"), 91447);
  assert.equal(parseLapTime("59.5"), 59500);
  assert.equal(parseLapTime(""), null);
  assert.equal(parseLapTime("DNF"), null);
});

test("yearsStrip marks gaps (Bahrain 2011 style)", () => {
  const strip = yearsStrip([2009, 2010, 2012, 2013]);
  assert.deepEqual(
    strip.map((c) => [c.year, c.held]),
    [
      [2009, true],
      [2010, true],
      [2011, false],
      [2012, true],
      [2013, true],
    ],
  );
  assert.deepEqual(missingYears(strip), [2011]);
  assert.equal(yearsStrip([2020], 2022).length, 3);
  assert.deepEqual(yearsStrip([]), []);
});

test("distinctYears collapses two races in one season", () => {
  assert.deepEqual(distinctYears([{ year: 2020 }, { year: 2019 }, { year: 2020 }]), [2019, 2020]);
});

test("historyState: new circuit with one or two races", () => {
  assert.equal(historyState(0), "none");
  assert.equal(historyState(1), "new");
  assert.equal(historyState(2), "new");
  assert.equal(historyState(3), "normal");
});

test("buildPoles prefers qualifying P1, falls back to grid 1, newest first", () => {
  const grid = flattenRaces([race(1990, 1, [result("a", "x")]), race(2000, 1, [result("b", "y")])]);
  const quali = flattenRaces(
    [
      {
        ...race(2000, 1),
        Results: undefined,
        QualifyingResults: [{ position: "1", Driver: drv("c"), Constructor: team("z"), Q1: "1:30.000", Q3: "1:29.000" }],
      },
    ],
    "qualifying",
  );
  const poles = buildPoles(quali, grid);
  assert.deepEqual(
    poles.map((p) => [p.year, p.driver.id, p.source, p.time]),
    [
      [2000, "c", "qualifying", "1:29.000"],
      [1990, "a", "grid", null],
    ],
  );
});

test("buildPodiums joins P1/P2/P3 per race and keeps two races in one year apart", () => {
  const p1 = flattenRaces([race(2020, 1, [result("a", "x")]), race(2020, 2, [result("b", "y")])]);
  const p2 = flattenRaces([race(2020, 1, [result("b", "y", { position: "2" })])]);
  const p3 = flattenRaces([race(2020, 1, [result("c", "z", { position: "3" })])]);
  const pod = buildPodiums(p1, p2, p3);
  assert.equal(pod.length, 2);
  assert.equal(pod[0].round, 2);
  assert.deepEqual(pod[1].places.map((p) => p?.driver.id), ["a", "b", "c"]);
  assert.equal(pod[0].places[1], null);
});

test("leaders: most wins by driver and team, ties go to who got there first", () => {
  const wins = flattenRaces([
    race(2001, 1, [result("a", "x")]),
    race(2002, 1, [result("b", "x")]),
    race(2003, 1, [result("a", "y")]),
    race(2004, 1, [result("b", "x")]),
    race(2005, 1, [result("c", "x")]),
  ]);
  const drivers = byDriver(wins);
  assert.deepEqual(drivers.map((d) => [d.id, d.count]), [["a", 2], ["b", 2], ["c", 1]]);
  assert.deepEqual(drivers[0].years, [2001, 2003]);
  assert.deepEqual(byTeam(wins)[0], { id: "x", name: "Takım x", count: 4, years: [2001, 2002, 2004, 2005] });
});

test("fastestRaceLap and buildRecords", () => {
  const fastest = flattenRaces([
    race(2004, 1, [result("a", "x", { FastestLap: { rank: "1", lap: "40", Time: { time: "1:30.252" } } })]),
    race(2005, 1, [result("b", "y", { FastestLap: { rank: "1", lap: "12", Time: { time: "1:31.000" } } })]),
    race(1999, 1, [result("c", "z")]), // no lap time before 2004
  ]);
  const best = fastestRaceLap(fastest);
  assert.equal(best?.driver.id, "a");
  assert.equal(best?.fastestLap?.ms, 90252);

  const winners = flattenRaces([race(2004, 1, [result("a", "x")]), race(2005, 1, [result("a", "x")])]);
  const rec = buildRecords({ winners, podiumRows: winners, poles: [], fastest });
  assert.equal(rec.mostWins?.count, 2);
  assert.equal(rec.mostWinsTeam?.id, "x");
  assert.equal(rec.mostPoles, null);
  assert.equal(rec.fastestLap?.year, 2004);
});

test("incidentsFromRaceControl: red flag, SC, VSC, penalty; ignores sector reds and SC ending", () => {
  const msgs = [
    { lap_number: 3, category: "SafetyCar", flag: null, message: "SAFETY CAR DEPLOYED" },
    { lap_number: 5, category: "SafetyCar", flag: null, message: "SAFETY CAR IN THIS LAP" },
    { lap_number: 28, category: "SafetyCar", flag: null, message: "VSC DEPLOYED" },
    { lap_number: 10, category: "Flag", flag: "RED", scope: "Track", message: "RED FLAG" },
    { lap_number: 11, category: "Flag", flag: "RED", scope: "Sector", message: "RED IN SECTOR 2" },
    {
      lap_number: 30,
      category: "Other",
      flag: null,
      message: "FIA STEWARDS: 5 SECOND TIME PENALTY FOR CAR 11 (ORN) - CAUSING A COLLISION",
    },
    { lap_number: 31, category: "Other", flag: null, message: "FIA STEWARDS: 5 SECOND TIME PENALTY FOR CAR 11 (ORN) SERVED" },
  ];
  const inc = incidentsFromRaceControl(msgs);
  assert.deepEqual(inc.map((i) => [i.type, i.lap]), [["sc", 3], ["red", 10], ["vsc", 28], ["penalty", 30]]);
  assert.deepEqual(inc[3].drivers, ["ORN"]);
  assert.equal(inc[3].text, "5 sn ceza: causing a collision");
});

test("parsePenalty: drive through and unknown formats", () => {
  assert.equal(parsePenalty("FIA STEWARDS: DRIVE THROUGH PENALTY FOR CAR 4 (ABC) - UNSAFE RELEASE")?.text, "Pitten geçiş cezası: unsafe release");
  assert.equal(parsePenalty("INCIDENT INVOLVING CAR 4 NOTED"), null);
});

test("incidentsFromResults: retirements with lap, crash vs mechanical, DNS, DSQ; finishers skipped", () => {
  const rows = flattenRaces([
    race(2019, 2, [
      result("a", "x", { status: "Finished" }),
      result("b", "x", { status: "+1 Lap", laps: "56" }),
      result("c", "y", { status: "Collision", laps: "0" }),
      result("d", "y", { status: "Engine", laps: "40" }),
      result("e", "z", { status: "Did not start", laps: "0" }),
      result("f", "z", { status: "Disqualified", laps: "57" }),
    ]),
  ]);
  const inc = incidentsFromResults(rows);
  assert.deepEqual(
    inc.map((i) => [i.type, i.lap, i.drivers[0], i.text]),
    [
      ["crash", 1, "C", "Çarpışma"],
      ["dnf", 41, "D", "Motor arızası"],
      ["dnf", null, "E", "Start almadı"],
      ["penalty", null, "F", "Diskalifiye edildi"],
    ],
  );
  const years = retirementYears(rows);
  assert.equal(years.length, 1);
  assert.equal(years[0].detail, "retirements");
});
