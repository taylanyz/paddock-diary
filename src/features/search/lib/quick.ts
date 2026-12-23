import { foldSearch } from "./text";

export type QuickEntry = {
  kind: "driver" | "team" | "circuit" | "week";
  href: string;
  label: string;
  hint: string;
  /** team colour, when there is one */
  color?: string | null;
  /** extra searchable text (code, country, year…) */
  keywords: string;
};

/** Turkish names of the countries on the calendar, so "Bahreyn" finds Bahrain. */
const COUNTRY_TR: Record<string, string> = {
  Australia: "Avustralya",
  Austria: "Avusturya",
  Azerbaijan: "Azerbaycan",
  Bahrain: "Bahreyn",
  Belgium: "Belçika",
  Brazil: "Brezilya",
  Canada: "Kanada",
  China: "Çin",
  France: "Fransa",
  Germany: "Almanya",
  Hungary: "Macaristan",
  Italy: "İtalya",
  Japan: "Japonya",
  Malaysia: "Malezya",
  Mexico: "Meksika",
  Monaco: "Monako",
  Netherlands: "Hollanda",
  Portugal: "Portekiz",
  Qatar: "Katar",
  "Saudi Arabia": "Suudi Arabistan",
  Singapore: "Singapur",
  Spain: "İspanya",
  Turkey: "Türkiye",
  UAE: "Birleşik Arap Emirlikleri Abu Dabi",
  UK: "İngiltere Britanya",
  USA: "Amerika ABD",
};

export const countryKeywords = (country: string | null) =>
  country ? `${country} ${COUNTRY_TR[country] ?? ""}` : "";

/**
 * Entries matching every term, best first: matches in the label count more than
 * matches in the keywords, and word starts more than middles. Terms under 4 letters match word starts only
 * ("ver" is Verstappen, not Silverstone).
 */
export function rankEntries(entries: QuickEntry[], terms: string[], perKind = 5): QuickEntry[] {
  if (terms.length === 0) return [];
  const scored: { e: QuickEntry; score: number }[] = [];
  for (const e of entries) {
    const label = ` ${foldSearch(e.label)}`;
    const extra = ` ${foldSearch(`${e.keywords} ${e.hint}`)}`;
    let score = 0;
    for (const t of terms) {
      const s = label.includes(` ${t}`) ? 4 : extra.includes(` ${t}`) ? 3 : t.length < 4 ? 0 : label.includes(t) ? 2 : extra.includes(t) ? 1 : 0;
      if (s === 0) {
        score = 0;
        break;
      }
      score += s;
    }
    if (score > 0) scored.push({ e, score });
  }
  scored.sort((a, b) => b.score - a.score); // stable: keeps the given order on ties
  const used = new Map<string, number>();
  return scored
    .filter(({ e }) => {
      const n = (used.get(e.kind) ?? 0) + 1;
      used.set(e.kind, n);
      return n <= perKind;
    })
    .map(({ e }) => e);
}
