/**
 * Search text helpers. Pure (no DB, no React) so they run on both sides and in tests.
 *
 * Both the stored column (`Note.bodySearch`) and the query go through `foldSearch`,
 * so "LECLERC'İN", "leclercin" and "şık"/"sik" style differences do not matter.
 */

/** Folds one character: lowercase, diacritics removed, Turkish ı/İ → i (ş→s, ğ→g, ü→u, ö→o, ç→c). */
function foldChar(ch: string): string {
  if (ch === "ı" || ch === "İ" || ch === "I") return "i";
  return ch.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/** Case- and diacritic-insensitive form; runs of whitespace become one space. */
export function foldSearch(s: string): string {
  let out = "";
  for (const ch of s) out += foldChar(ch);
  return out.replace(/\s+/g, " ").trim();
}

/** Columns stored next to the Tiptap body. */
export function searchColumns(plainText: string): { bodyText: string; bodySearch: string } {
  const bodyText = plainText.trim();
  return { bodyText, bodySearch: foldSearch(bodyText) };
}

/** Query → folded terms (AND search). Very short or duplicate terms are dropped. */
export function searchTerms(q: string | null | undefined, maxTerms = 6): string[] {
  if (!q) return [];
  const terms = foldSearch(q)
    .split(" ")
    .map((t) => t.replace(/^['’".,;:!?()]+|['’".,;:!?()]+$/g, ""))
    .filter((t) => t.length >= 2);
  return [...new Set(terms)].slice(0, maxTerms);
}

/** Folded text plus, for every folded char, the index of the original char it came from. */
function foldWithMap(s: string): { folded: string; map: number[] } {
  let folded = "";
  const map: number[] = [];
  let i = 0;
  for (const ch of s) {
    const f = foldChar(ch);
    folded += f;
    for (let k = 0; k < f.length; k++) map.push(i);
    i += ch.length;
  }
  return { folded, map };
}

/** Ranges [start, end) in the ORIGINAL text that match any term, merged and sorted. */
export function findMatches(text: string, terms: string[]): [number, number][] {
  if (terms.length === 0) return [];
  const { folded, map } = foldWithMap(text);
  const ranges: [number, number][] = [];
  for (const term of terms) {
    let from = 0;
    for (;;) {
      const at = folded.indexOf(term, from);
      if (at < 0) break;
      const lastIdx = map[at + term.length - 1];
      // End after the whole original char (surrogate pairs).
      let end = lastIdx + (text.codePointAt(lastIdx)! > 0xffff ? 2 : 1);
      // Keep combining marks of decomposed text with their letter.
      while (end < text.length && /\p{M}/u.test(text[end])) end++;
      ranges.push([map[at], end]);
      from = at + term.length;
    }
  }
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([r[0], r[1]]);
  }
  return merged;
}

export type SnippetPart = { text: string; hit: boolean };

/**
 * A short excerpt around the first match, split into parts so the UI can wrap hits
 * in <mark>. Without a match (or terms) it is the start of the text.
 * Cuts at word boundaries and adds "…" where text was left out.
 */
export function makeSnippet(text: string, terms: string[], radius = 90): SnippetPart[] {
  const flat = text.replace(/\s+/g, " ").trim();
  if (!flat) return [];
  const matches = findMatches(flat, terms);
  const first = matches[0];

  let start = 0;
  let end = Math.min(flat.length, radius * 2);
  if (first) {
    start = Math.max(0, first[0] - radius);
    end = Math.min(flat.length, first[1] + radius);
  }
  // Snap to word boundaries.
  if (start > 0) {
    const sp = flat.indexOf(" ", start);
    if (sp >= 0 && (!first || sp < first[0])) start = sp + 1;
  }
  if (end < flat.length) {
    const sp = flat.lastIndexOf(" ", end);
    if (sp > (first ? first[1] : start)) end = sp;
  }

  const parts: SnippetPart[] = [];
  const push = (t: string, hit: boolean) => {
    if (t) parts.push({ text: t, hit });
  };
  if (start > 0) push("…", false);
  let pos = start;
  for (const [a, b] of matches) {
    if (b <= start || a >= end) continue;
    const s = Math.max(a, start);
    const e = Math.min(b, end);
    push(flat.slice(pos, s), false);
    push(flat.slice(s, e), true);
    pos = e;
  }
  push(flat.slice(pos, end), false);
  if (end < flat.length) push("…", false);
  return parts;
}
