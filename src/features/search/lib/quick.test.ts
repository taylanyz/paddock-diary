import assert from "node:assert/strict";
import { test } from "node:test";
import { countryKeywords, rankEntries, type QuickEntry } from "./quick";
import { searchTerms } from "./text";

// Sample ("örnek") entries.
const entry = (kind: QuickEntry["kind"], label: string, keywords = ""): QuickEntry => ({
  kind,
  label,
  keywords,
  hint: "",
  href: `/${label}`,
});
const entries = [
  entry("driver", "Örnek Şahin", "SAH"),
  entry("driver", "Deniz Yaşahin", "YAS"),
  entry("team", "Örnek Takım"),
  entry("circuit", "Sakhir", countryKeywords("Bahrain")),
  entry("week", "Bahrain Grand Prix", `2026 ${countryKeywords("Bahrain")}`),
];
const find = (q: string) => rankEntries(entries, searchTerms(q)).map((e) => e.label);

test("ignores case and Turkish letters, word starts first", () => {
  assert.deepEqual(find("SAHIN"), ["Örnek Şahin", "Deniz Yaşahin"]);
});
test("short terms match word starts only", () => {
  assert.deepEqual(find("sah"), ["Örnek Şahin"]);
});
test("finds codes and Turkish country names", () => {
  assert.deepEqual(find("yas"), ["Deniz Yaşahin"]);
  assert.deepEqual(find("bahreyn"), ["Sakhir", "Bahrain Grand Prix"]);
});
test("every term has to match", () => {
  assert.deepEqual(find("bahreyn 2026"), ["Bahrain Grand Prix"]);
  assert.deepEqual(find("bahreyn 1999"), []);
});
test("limits results per kind", () => {
  const many = Array.from({ length: 9 }, (_, i) => entry("driver", `Pilot ${i}`));
  assert.equal(rankEntries(many, ["pilot"], 5).length, 5);
});
test("no terms, no results", () => assert.deepEqual(find("a"), []));
