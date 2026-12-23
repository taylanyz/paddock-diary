import assert from "node:assert/strict";
import { test } from "node:test";
import { isRaceWeek } from "./race-week";

const start = new Date("2027-03-12T11:30:00Z"); // Friday
const end = new Date("2027-03-14T17:00:00Z");
const at = (s: string) => isRaceWeek(start, end, new Date(s));

test("race week runs from Monday to the night after the race", () => {
  assert.equal(at("2027-03-07T23:59:00Z"), false);
  assert.equal(at("2027-03-08T00:00:00Z"), true);
  assert.equal(at("2027-03-14T18:00:00Z"), true);
  assert.equal(at("2027-03-15T06:00:00Z"), false);
});

test("without an end date the week still closes after three days", () => {
  assert.equal(isRaceWeek(start, null, new Date("2027-03-14T12:00:00Z")), true);
  assert.equal(isRaceWeek(start, null, new Date("2027-03-16T12:00:00Z")), false);
});
