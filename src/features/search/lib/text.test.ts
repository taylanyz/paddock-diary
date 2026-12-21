// Run: npx tsx --test src/features/search/lib/text.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { findMatches, foldSearch, makeSnippet, searchColumns, searchTerms } from "./text";

// Sample note text for tests only (örnek).
const sample =
  "Örnek not: Leclerc'in stratejisi berbattı. İlk turda ŞIK bir geçiş yaptı ama Ferrari pit'te çuvalladı; " +
  "sonra yağmur başladı ve herkes ara lastiğe geçti. Hülkenberg sessiz sedasız puan topladı.";

test("foldSearch folds Turkish letters and case", () => {
  assert.equal(foldSearch("ŞIK Işık İstanbul ğüöç"), "sik isik istanbul guoc");
  assert.equal(foldSearch("  Leclerc'İN \n  stratejisi "), "leclerc'in stratejisi");
  assert.equal(foldSearch("Hülkenberg"), "hulkenberg");
});

test("searchColumns stores trimmed text and the folded copy", () => {
  assert.deepEqual(searchColumns("  Yağmur başladı \n"), { bodyText: "Yağmur başladı", bodySearch: "yagmur basladi" });
});

test("searchTerms splits, folds, drops punctuation, short and duplicate terms", () => {
  assert.deepEqual(searchTerms("  Yağmur, YAGMUR  a  Çuvalladı! "), ["yagmur", "cuvalladi"]);
  assert.deepEqual(searchTerms(""), []);
  assert.deepEqual(searchTerms(null), []);
});

test("findMatches maps folded hits back to the original text", () => {
  const text = "ŞIK geçiş, şık değil";
  const ranges = findMatches(text, ["sik"]);
  assert.deepEqual(
    ranges.map(([a, b]) => text.slice(a, b)),
    ["ŞIK", "şık"],
  );
  // Decomposed input (e + combining acute) still maps to whole characters.
  const nfd = "café açık";
  assert.deepEqual(
    findMatches(nfd, ["cafe"]).map(([a, b]) => nfd.slice(a, b)),
    ["cafe\u0301"],
  );
});

test("makeSnippet marks every hit near the first match", () => {
  const parts = makeSnippet(sample, searchTerms("yagmur ara"), 40);
  const hits = parts.filter((p) => p.hit).map((p) => p.text);
  assert.deepEqual(hits, ["yağmur", "ara"]);
  const joined = parts.map((p) => p.text).join("");
  assert.ok(joined.startsWith("…"), "text before the window is cut");
  assert.ok(joined.endsWith("…"), "text after the window is cut");
  assert.ok(joined.includes("yağmur başladı"));
});

test("makeSnippet without a match shows the start of the note", () => {
  const parts = makeSnippet(sample, ["monza"], 20);
  assert.equal(parts.some((p) => p.hit), false);
  assert.ok(parts[0].text.startsWith("Örnek not"));
  assert.equal(parts[parts.length - 1].text, "…");
  assert.deepEqual(makeSnippet("   ", ["x"]), []);
});

test("makeSnippet keeps short notes whole", () => {
  const parts = makeSnippet("Leclerc'in startı", searchTerms("LECLERC"));
  assert.deepEqual(parts, [
    { text: "Leclerc", hit: true },
    { text: "'in startı", hit: false },
  ]);
});
