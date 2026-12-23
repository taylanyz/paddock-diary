import { db } from "@/lib/db";
import { noteHref, noteWhere } from "./components/NoteHitCard";
import { countryKeywords, rankEntries, type QuickEntry } from "./lib/quick";
import { makeSnippet, searchTerms } from "./lib/text";
import { parseSearchParams, searchNotes } from "./queries";

export type QuickResult = {
  kind: QuickEntry["kind"] | "note";
  href: string;
  label: string;
  hint: string;
  color?: string | null;
};

/** Drivers, teams, circuits and race weeks. A few hundred rows, so it is read as is. */
async function loadEntries(): Promise<QuickEntry[]> {
  const [drivers, teams, circuits, meetings] = await Promise.all([
    db.driver.findMany({
      orderBy: { lastName: "asc" },
      select: {
        id: true,
        code: true,
        firstName: true,
        lastName: true,
        results: {
          take: 1,
          orderBy: { session: { meeting: { startDate: "desc" } } },
          select: { team: { select: { name: true, colorHex: true } } },
        },
      },
    }),
    db.team.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, colorHex: true } }),
    db.circuit.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, locality: true, country: true } }),
    db.meeting.findMany({
      orderBy: [{ seasonYear: "desc" }, { round: "asc" }],
      select: {
        seasonYear: true,
        round: true,
        name: true,
        circuit: { select: { name: true, locality: true, country: true } },
      },
    }),
  ]);
  return [
    ...drivers.map((d): QuickEntry => {
      const team = d.results[0]?.team;
      return {
        kind: "driver",
        href: `/pilot/${encodeURIComponent(d.id)}`,
        label: `${d.firstName} ${d.lastName}`,
        hint: team?.name ?? "",
        color: team?.colorHex,
        keywords: d.code ?? "",
      };
    }),
    ...teams.map((t): QuickEntry => ({
      kind: "team",
      href: `/takim/${encodeURIComponent(t.id)}`,
      label: t.name,
      hint: "",
      color: t.colorHex,
      keywords: "",
    })),
    ...meetings.map((m): QuickEntry => ({
      kind: "week",
      href: `/sezon/${m.seasonYear}/${m.round}`,
      label: m.name,
      hint: `${m.seasonYear} · Tur ${m.round}`,
      keywords: `${m.circuit.name} ${m.circuit.locality ?? ""} ${countryKeywords(m.circuit.country)}`,
    })),
    ...circuits.map((c): QuickEntry => ({
      kind: "circuit",
      href: `/pist/${encodeURIComponent(c.id)}`,
      label: c.name,
      hint: [c.locality, c.country].filter(Boolean).join(", "),
      keywords: countryKeywords(c.country),
    })),
  ];
}

const MAX_NOTES = 5;

/** Everything the quick search box shows for a query, grouped by kind in display order. */
export async function quickSearch(q: string): Promise<QuickResult[]> {
  const terms = searchTerms(q);
  if (terms.length === 0) return [];
  const [entries, notes] = await Promise.all([loadEntries(), searchNotes(parseSearchParams({ q }), MAX_NOTES)]);
  const ranked = rankEntries(entries, terms);
  const order: QuickEntry["kind"][] = ["driver", "team", "week", "circuit"];
  return [
    ...order.flatMap((kind) =>
      ranked.filter((e) => e.kind === kind).map(({ href, label, hint, color }) => ({ kind, href, label, hint, color })),
    ),
    ...notes.map((n): QuickResult => ({
      kind: "note",
      href: noteHref(n),
      label: makeSnippet(n.bodyText, terms, 40)
        .map((p) => p.text)
        .join(""),
      hint: `${n.meetingName} ${n.year} · ${noteWhere(n)}`,
    })),
  ];
}
