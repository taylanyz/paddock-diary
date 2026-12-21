// Run: npx tsx --test src/features/replay/lib/replay.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MISSING,
  decodeInt16,
  encodeInt16,
  formatClock,
  formatGap,
  frameFor,
  isOutAt,
  lapAt,
  lastAt,
  positionAt,
  recentMessages,
  resample,
  standingsAt,
  statusPeriods,
  tickerMessages,
  trackAspect,
  trackTransform,
} from "./replay";

// Synthetic values for tests only (örnek), not real race data.

test("Int16 encode/decode round-trips, including MISSING and extremes", () => {
  const v = new Int16Array([0, 1, -1, 32767, -32767, MISSING, 1234]);
  assert.deepEqual([...decodeInt16(encodeInt16(v))], [...v]);
});

test("encode handles arrays larger than one String.fromCharCode chunk", () => {
  const v = new Int16Array(50_000).map((_, i) => (i % 2 ? i % 30000 : -(i % 30000)));
  assert.deepEqual(decodeInt16(encodeInt16(v)), v);
});

test("resample interpolates linearly and leaves gaps MISSING", () => {
  const samples = [
    { t: 0, x: 0, y: 0 },
    { t: 1000, x: 100, y: 50 },
    // 10 s hole: car in the garage
    { t: 11_000, x: 300, y: 0 },
  ];
  const out = resample(samples, 24, 500, [0, 0], 1);
  assert.deepEqual([out[0], out[1]], [0, 0]);
  assert.deepEqual([out[2], out[3]], [50, 25]); // t = 500
  assert.deepEqual([out[4], out[5]], [100, 50]); // t = 1000
  assert.equal(out[2 * 10], MISSING); // t = 5000, inside the hole
  assert.deepEqual([out[2 * 22], out[2 * 22 + 1]], [300, 0]); // t = 11000
});

test("resample holds the last sample for up to 5 s", () => {
  const out = resample([{ t: 0, x: 10, y: 20 }], 12, 500, [0, 0], 1);
  assert.deepEqual([out[2 * 10], out[2 * 10 + 1]], [10, 20]); // t = 5000
  assert.equal(out[2 * 11], MISSING); // t = 5500
});

test("frameFor fits every point into Int16", () => {
  const pts = [
    { x: -90_000, y: 5_000 },
    { x: 90_000, y: -5_000 },
  ];
  const { center, scale } = frameFor(pts);
  for (const p of pts) {
    assert.ok(Math.abs((p.x - center[0]) / scale) <= 32767);
    assert.ok(Math.abs((p.y - center[1]) / scale) <= 32767);
  }
  assert.deepEqual(frameFor([]), { center: [0, 0], scale: 1 });
});

test("positionAt interpolates between frames and maps back to the track frame", () => {
  const xy = new Int16Array([0, 0, 10, 20, MISSING, MISSING]);
  const meta = { stepMs: 500, frames: 3, center: [1000, 2000] as [number, number], scale: 2 };
  assert.deepEqual(positionAt(xy, meta, 250), [1010, 2020]);
  assert.deepEqual(positionAt(xy, meta, 500), [1020, 2040]);
  // next frame missing: hold the last known one
  assert.deepEqual(positionAt(xy, meta, 750), [1020, 2040]);
  assert.equal(positionAt(xy, meta, 1000), null);
});

test("lastAt and lapAt use binary search on sorted times", () => {
  const rows: [number, number][] = [
    [0, 5],
    [100, 3],
    [200, 1],
  ];
  assert.equal(lastAt(rows, -1), -1);
  assert.equal(lastAt(rows, 0), 0);
  assert.equal(lastAt(rows, 150), 1);
  assert.equal(lastAt(rows, 999), 2);
  assert.equal(lapAt([1000, 2000, 3000], 999), 0);
  assert.equal(lapAt([1000, 2000, 3000], 1000), 1);
  assert.equal(lapAt([1000, 2000, 3000], 2500), 2);
});

test("statusPeriods opens and closes SC, VSC and red flag", () => {
  const rc = [
    { t: 100, category: "SafetyCar", flag: null, message: "SAFETY CAR DEPLOYED" },
    { t: 400, category: "SafetyCar", flag: null, message: "SAFETY CAR IN THIS LAP" },
    { t: 500, category: "SafetyCar", flag: null, message: "VIRTUAL SAFETY CAR DEPLOYED" },
    { t: 600, category: "SafetyCar", flag: null, message: "VIRTUAL SAFETY CAR ENDING" },
    { t: 700, category: "Flag", flag: "YELLOW", scope: "Sector", message: "YELLOW IN TRACK SECTOR 4" },
    { t: 800, category: "Flag", flag: "RED", scope: "Track", message: "RED FLAG" },
  ];
  assert.deepEqual(statusPeriods(rc, 1000), [
    { kind: "SC", from: 100, to: 400 },
    { kind: "VSC", from: 500, to: 600 },
    { kind: "RED", from: 800, to: 1000 },
  ]);
});

test("tickerMessages keeps notable messages in the window, not lap time deletions", () => {
  const rc = [
    { t: -5, category: "Flag", flag: "GREEN", scope: "Track", message: "GREEN LIGHT - PIT EXIT OPEN" },
    { t: 10, category: "Other", flag: null, message: "CAR 1 (VER) TIME 1:23.456 DELETED - TRACK LIMITS AT TURN 4 LAP 3" },
    { t: 15, category: "Other", flag: null, message: "TURN 1 INCIDENT INVOLVING CARS 4 (NOR) AND 16 (LEC) UNDER INVESTIGATION" },
    { t: 20, category: "Other", flag: null, message: "RISK OF RAIN FOR F1 RACE IS 0%" },
    { t: 30, category: "Flag", flag: "CHEQUERED", message: "CHEQUERED FLAG" },
  ];
  assert.deepEqual(
    tickerMessages(rc, 0, 100).map((m) => m.kind),
    ["PENALTY", "FLAG"],
  );
});

test("standingsAt sorts by last position and puts unknown positions last", () => {
  const drivers = [
    { pos: [[0, 2], [50, 1]] as [number, number][], gap: [[50, 0]] as [number, number | string][] },
    { pos: [[0, 1], [50, 2]] as [number, number][], gap: [[50, 1.4]] as [number, number | string][] },
    { pos: [] as [number, number][], gap: [] as [number, number | string][] },
  ];
  assert.deepEqual(
    standingsAt(drivers, 10).map((s) => s.index),
    [1, 0, 2],
  );
  const later = standingsAt(drivers, 60);
  assert.deepEqual(later.map((s) => s.index), [0, 1, 2]);
  assert.equal(later[1].gap, 1.4);
  assert.equal(later[2].position, null);
});

test("recentMessages returns the newest messages up to a time", () => {
  const ms = [10, 20, 30, 40].map((t) => ({ t, kind: "INFO" as const, text: String(t) }));
  assert.deepEqual(
    recentMessages(ms, 35, 2).map((m) => m.t),
    [30, 20],
  );
  assert.deepEqual(recentMessages(ms, 5, 2), []);
});

test("trackTransform fits the outline inside the box with padding, y flipped", () => {
  const square: [number, number][] = [
    [0, 0],
    [100, 0],
    [100, 50],
    [0, 50],
  ];
  const f = trackTransform(square, 0, 400, 400, 20);
  assert.deepEqual(f(0, 50), [20, 110]); // top-left after the y flip, centred vertically
  assert.deepEqual(f(100, 0), [380, 290]);
  assert.equal(trackAspect(square, 0), 0.5);
  assert.ok(Math.abs(trackAspect(square, 90) - 2) < 1e-9);
});

test("formatClock and formatGap", () => {
  assert.equal(formatClock(65_000), "01:05");
  assert.equal(formatClock(3_725_000), "1:02:05");
  assert.equal(formatGap(2.345), "+2.3");
  assert.equal(formatGap("+1 LAP"), "+1 TUR");
  assert.equal(formatGap(0), "");
  assert.equal(formatGap(null), "");
});

test("isOutAt: retired cars are out, lapped cars and red flags are not", () => {
  const min = 60_000;
  const leader = [0, 1, 2, 3, 4, 5, 6].map((i) => i * 1.5 * min);
  // lapped car: one lap down but still starting laps
  assert.equal(isOutAt([0, 1.6 * min, 3.2 * min, 4.8 * min, 6.4 * min], leader, 7 * min), false);
  // retired after lap 2
  assert.equal(isOutAt([0, 1.6 * min], leader, 7 * min), true);
  // retired on lap 1 (no laps at all)
  assert.equal(isOutAt([], leader, 5 * min), true);
  // before the start
  assert.equal(isOutAt([], leader, -1), false);
  // red flag: nobody starts a lap for 30 minutes
  const red = [0, 1.5 * min];
  assert.equal(isOutAt([0, 1.5 * min], red, 31 * min), false);
});
