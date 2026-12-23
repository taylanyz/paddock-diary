import assert from "node:assert/strict";
import { test } from "node:test";
import { NEW_CIRCUITS, newCircuitOutline } from "../data/new-circuits";
import type { PosterCircuit } from "../types";
import { diff, sun } from "./engine";
import { palette } from "./palette";

const at = (iso: string, lat: number, lng: number) => ({ at: iso, lat, lng, pts: [] }) as unknown as PosterCircuit;

test("sun is high at noon on the equator at the equinox and gone at midnight", () => {
  assert.ok(sun(at("2027-03-20T12:07:00Z", 0, 0)) > 88);
  assert.ok(sun(at("2027-03-20T00:07:00Z", 0, 0)) < -88);
});

test("Jeddah starts at night, Istanbul in daylight", () => {
  assert.ok(sun(at("2027-03-21T18:00:00Z", 21.63, 39.1)) < -3);
  assert.ok(sun(at("2027-10-03T12:00:00Z", 40.95, 29.4)) > 12);
});

test("a circuit without an outline has no height difference", () => {
  assert.equal(diff(at("2027-03-20T12:00:00Z", 0, 0)), 0);
});

test("every new circuit has an outline, corners and a flag", () => {
  for (const c of Object.values(NEW_CIRCUITS)) {
    const o = newCircuitOutline(c.id);
    assert.ok(o.pts.length > 100 && o.corners.length > 10, c.id);
    assert.ok(palette(c as unknown as PosterCircuit, {}).flag, c.id);
  }
});
