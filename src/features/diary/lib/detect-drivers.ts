/**
 * Finds drivers mentioned in a note so they can be tagged automatically
 * ("Leclerc hakkında yazdığım her şey"). Pure, runs on client and server.
 */

export type DriverRef = {
  id: string;
  code: string | null;
  firstName: string;
  lastName: string;
};

/** Case- and accent-insensitive form; Turkish dotless/dotted i fold to "i". */
export function fold(s: string): string {
  return s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[ıİI]/g, "i")
    .toLowerCase();
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Returns ids of drivers mentioned in `text`, in the order given.
 *
 * - Last name: matched at a word start, any ending allowed, so Turkish suffixes
 *   work ("Leclerc'in", "Verstappen'e", "Norrisin").
 * - First name: whole word (apostrophe suffix allowed), only when no other
 *   driver in the list shares it.
 * - Three-letter code: exact uppercase whole word ("VER"), so the Turkish
 *   word "ver" does not match.
 */
export function detectDrivers(text: string, drivers: DriverRef[]): string[] {
  if (!text.trim()) return [];
  const folded = fold(text);
  const firstNameCounts = new Map<string, number>();
  for (const d of drivers) {
    const f = fold(d.firstName);
    firstNameCounts.set(f, (firstNameCounts.get(f) ?? 0) + 1);
  }

  const found: string[] = [];
  for (const d of drivers) {
    const last = fold(d.lastName);
    const first = fold(d.firstName);
    const lastRe = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(last)}`, "u");
    const firstRe = new RegExp(
      `(?<![\\p{L}\\p{N}])${escapeRegExp(first)}(?=$|[^\\p{L}\\p{N}]|['’])`,
      "u",
    );
    const codeRe = d.code
      ? new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(d.code.toUpperCase())}(?![\\p{L}\\p{N}])`, "u")
      : null;

    const hit =
      (last.length >= 3 && lastRe.test(folded)) ||
      (first.length >= 3 && firstNameCounts.get(first) === 1 && firstRe.test(folded)) ||
      (codeRe !== null && codeRe.test(text));
    if (hit) found.push(d.id);
  }
  return found;
}
