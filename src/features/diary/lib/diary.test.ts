// Run: npx tsx --test src/features/diary/lib/diary.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { detectDrivers, type DriverRef } from "./detect-drivers";
import { DiaryInputError } from "./errors";
import { normalizeIncomingBody, noteText, parseNoteBody } from "./note-body";
import { parseIdList, parseRadio, parseScore } from "./validation";

// Sample drivers for tests only (örnek).
const drivers: DriverRef[] = [
  { id: "leclerc", code: "LEC", firstName: "Charles", lastName: "Leclerc" },
  { id: "max_verstappen", code: "VER", firstName: "Max", lastName: "Verstappen" },
  { id: "norris", code: "NOR", firstName: "Lando", lastName: "Norris" },
  { id: "piastri", code: "PIA", firstName: "Oscar", lastName: "Piastri" },
  { id: "sainz", code: "SAI", firstName: "Carlos", lastName: "Sainz" },
  { id: "hulkenberg", code: "HUL", firstName: "Nico", lastName: "Hülkenberg" },
];

test("detects last names with Turkish suffixes", () => {
  assert.deepEqual(detectDrivers("Leclerc'in stratejisi berbattı, Verstappen'e kaybetti", drivers), [
    "leclerc",
    "max_verstappen",
  ]);
  assert.deepEqual(detectDrivers("Norrisin turu harikaydı", drivers), ["norris"]);
});

test("is case and accent insensitive, folds Turkish i", () => {
  assert.deepEqual(detectDrivers("PIASTRI ve hulkenberg", drivers), ["piastri", "hulkenberg"]);
});

test("codes match only as uppercase words, so Turkish 'ver' does not", () => {
  assert.deepEqual(detectDrivers("bana bir şans ver", drivers), []);
  assert.deepEqual(detectDrivers("VER pit'e girdi", drivers), ["max_verstappen"]);
});

test("first names match as whole words only", () => {
  assert.deepEqual(detectDrivers("Lando'nun startı", drivers), ["norris"]);
  assert.deepEqual(detectDrivers("maximum hız", drivers), []);
  assert.deepEqual(detectDrivers("Max yine kazandı", drivers), ["max_verstappen"]);
});

test("does not match inside other words", () => {
  assert.deepEqual(detectDrivers("asainz", drivers), []);
});

test("parseNoteBody reads Tiptap JSON and falls back to plain text", () => {
  const doc = { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Selam" }] }] };
  assert.deepEqual(parseNoteBody(JSON.stringify(doc)), doc);
  assert.equal(noteText(parseNoteBody("eski not\n\nikinci paragraf")), "eski not\nikinci paragraf");
  assert.equal(parseNoteBody("{bozuk").type, "doc");
});

test("normalizeIncomingBody rejects empty and malformed bodies", () => {
  assert.throws(() => normalizeIncomingBody('{"type":"doc","content":[{"type":"paragraph"}]}'), DiaryInputError);
  assert.throws(() => normalizeIncomingBody("not json"), DiaryInputError);
  assert.throws(() => normalizeIncomingBody('{"type":"paragraph"}'), DiaryInputError);
  assert.throws(() => normalizeIncomingBody(42), DiaryInputError);
  assert.throws(() => normalizeIncomingBody("x".repeat(300_000)), DiaryInputError);
  const ok = normalizeIncomingBody(
    '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"iyi yarış"}]}]}',
  );
  assert.equal(noteText(ok.doc), "iyi yarış");
});

test("parseScore accepts 1–10 integers only", () => {
  assert.equal(parseScore(7), 7);
  assert.equal(parseScore("10"), 10);
  for (const bad of [0, 11, 5.5, "abc", null, undefined]) {
    assert.throws(() => parseScore(bad), DiaryInputError);
  }
});

test("parseIdList dedupes and rejects odd ids", () => {
  assert.deepEqual(parseIdList(["a", "a", "b"]), ["a", "b"]);
  assert.deepEqual(parseIdList("nope"), []);
  assert.throws(() => parseIdList(["drop table"]), DiaryInputError);
});

test("parseLap: empty is null, 1–99 accepted, anything else rejected", async () => {
  const { parseLap } = await import("./validation");
  assert.equal(parseLap(""), null);
  assert.equal(parseLap(null), null);
  assert.equal(parseLap("34"), 34);
  assert.throws(() => parseLap(0), DiaryInputError);
  assert.throws(() => parseLap(1.5), DiaryInputError);
  assert.throws(() => parseLap("abc"), DiaryInputError);
});

test("parseRadio accepts F1 live timing mp3 clips and rejects the rest", () => {
  // örnek URL, not a real recording
  const url = "https://livetiming.formula1.com/static/2026/ornek/TeamRadio/OrnekRadio_01.mp3";
  assert.equal(parseRadio(null), null);
  assert.equal(parseRadio(undefined), null);
  const r = parseRadio({ url, at: "2026-12-06T13:10:00.000Z", driverId: "ornek_a" });
  assert.equal(r?.url, url);
  assert.equal(r?.at.toISOString(), "2026-12-06T13:10:00.000Z");
  assert.equal(r?.driverId, "ornek_a");
  assert.equal(parseRadio({ url, at: Date.parse("2026-12-06T13:10:00Z"), driverId: null })?.driverId, null);

  for (const bad of [
    "radio",
    { url: "http://livetiming.formula1.com/x.mp3", at: "2026-12-06T13:10:00Z" },
    { url: "https://example.com/x.mp3", at: "2026-12-06T13:10:00Z" },
    { url: "https://livetiming.formula1.com/x.wav", at: "2026-12-06T13:10:00Z" },
    { url: "javascript:alert(1)", at: "2026-12-06T13:10:00Z" },
    { url, at: "yesterday" },
    { url, at: "1990-01-01T00:00:00Z" },
    { url, at: "2026-12-06T13:10:00Z", driverId: "bad id!" },
  ]) {
    assert.throws(() => parseRadio(bad), DiaryInputError);
  }
});
