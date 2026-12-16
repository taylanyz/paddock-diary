/**
 * Automatic session summary draft (CLAUDE.md §5, "Otomatik özet taslağı").
 * Pure: builds short Turkish sentences from stored results and race control
 * messages. The user turns the draft into a note and adds their own comment.
 */

import { trackStatusPeriods, type TrackStatusPeriod } from "@/features/race-story/lib/race";

export type SummaryKind = "practice" | "qualifying" | "race";

export type SummaryResult = {
  driverId: string;
  name: string; // last name, shown as is (no Turkish suffixes)
  team: string;
  position: number | null;
  grid: number | null;
  status: string | null;
  laps: number | null;
  bestLapMs: number | null;
  q1Ms: number | null;
  q2Ms: number | null;
  q3Ms: number | null;
};

export type RaceControlMessage = {
  lap_number: number | null;
  category: string;
  flag: string | null;
  scope?: string | null;
  message: string;
};

export type SessionSummary = {
  lines: string[];
  /** drivers named in the draft, so the note gets tagged */
  driverIds: string[];
};

/** 92345 → "1:32.345" */
export function lapText(ms: number): string {
  const m = Math.floor(ms / 60_000);
  return `${m}:${((ms % 60_000) / 1000).toFixed(3).padStart(6, "0")}`;
}

/** 123 → "+0,123 sn" */
export function gapText(ms: number): string {
  return `+${(ms / 1000).toFixed(3).replace(".", ",")} sn`;
}

const STATUS_TR: Record<string, string> = {
  accident: "kaza",
  collision: "çarpışma",
  "collision damage": "çarpışma hasarı",
  spun: "spin",
  "spun off": "spin",
  retired: "bıraktı",
  engine: "motor",
  "power unit": "güç ünitesi",
  gearbox: "şanzıman",
  hydraulics: "hidrolik",
  brakes: "fren",
  suspension: "süspansiyon",
  electrical: "elektrik",
  overheating: "aşırı ısınma",
  "power loss": "güç kaybı",
  puncture: "lastik patlağı",
  wheel: "tekerlek",
  disqualified: "diskalifiye",
  "did not start": "start almadı",
  withdrew: "çekildi",
  "not classified": "klasman dışı",
  lapped: "klasman dışı",
};

function statusText(status: string | null): string | null {
  if (!status) return null;
  return STATUS_TR[status.trim().toLowerCase()] ?? status;
}

function list(names: string[]): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} ve ${names[names.length - 1]}`;
}

function lapRange(p: TrackStatusPeriod): string {
  return p.fromLap === p.toLap ? `tur ${p.fromLap}` : `tur ${p.fromLap}–${p.toLap}`;
}

/** Red flags in any session: one "RED" track-wide flag message per stoppage. */
export function countRedFlags(messages: RaceControlMessage[]): number {
  return messages.filter((m) => m.category === "Flag" && m.flag === "RED" && m.scope !== "Sector").length;
}

function eventLines(kind: SummaryKind, messages: RaceControlMessage[] | null, lastLap: number): string[] {
  if (!messages) return [];
  const reds = countRedFlags(messages);
  if (kind !== "race") return reds ? [`${reds} kırmızı bayrak.`] : [];

  const periods = trackStatusPeriods(messages, lastLap);
  const sc = periods.filter((p) => p.kind === "SC");
  const vsc = periods.filter((p) => p.kind === "VSC");
  const out: string[] = [];
  if (reds) out.push(`${reds} kırmızı bayrak.`);
  if (sc.length) out.push(`Güvenlik aracı: ${sc.map(lapRange).join(", ")}.`);
  if (vsc.length) out.push(`Sanal güvenlik aracı: ${vsc.map(lapRange).join(", ")}.`);
  if (!out.length) out.push("Kırmızı bayrak ya da güvenlik aracı yok.");
  return out;
}

function byPosition(results: SummaryResult[]): SummaryResult[] {
  return results
    .filter((r) => r.position != null)
    .sort((a, b) => a.position! - b.position!);
}

function raceLines(results: SummaryResult[], ids: Set<string>): string[] {
  const classified = byPosition(results);
  const [p1, p2, p3] = classified;
  const out: string[] = [];
  if (!p1) return out;

  ids.add(p1.driverId);
  const start =
    p1.grid === 1 ? "pole'den başladı" : p1.grid === 0 ? "pit yolundan başladı" : p1.grid ? `${p1.grid}. sıradan başladı` : null;
  out.push(`Kazanan: ${p1.name} (${p1.team})${start ? `, ${start}` : ""}.`);
  if (p2 && p3) out.push(`Podyum: ${p1.name}, ${p2.name}, ${p3.name}.`);

  const fastest = results
    .filter((r) => r.bestLapMs != null)
    .sort((a, b) => a.bestLapMs! - b.bestLapMs!)[0];
  if (fastest) {
    ids.add(fastest.driverId);
    out.push(`En hızlı tur: ${fastest.name} · ${lapText(fastest.bestLapMs!)}.`);
  }

  const gainer = classified
    .filter((r) => r.grid != null && r.grid > 0)
    .map((r) => ({ r, gain: r.grid! - r.position! }))
    .sort((a, b) => b.gain - a.gain)[0];
  if (gainer && gainer.gain >= 3) {
    ids.add(gainer.r.driverId);
    out.push(`En çok yükselen: ${gainer.r.name}, ${gainer.r.grid}. sıradan ${gainer.r.position}. sıraya (+${gainer.gain}).`);
  }

  const retired = results.filter((r) => r.position == null);
  if (retired.length) {
    const named = retired.map((r) => {
      const s = statusText(r.status);
      return s ? `${r.name} (${s})` : r.name;
    });
    out.push(`Klasmana giremeyen ${retired.length} pilot: ${list(named)}.`);
  } else {
    out.push("Bütün pilotlar yarışı bitirdi.");
  }
  return out;
}

const Q3_CARS = 10;

function qualifyingLines(results: SummaryResult[], ids: Set<string>): string[] {
  const classified = byPosition(results);
  const best = (r: SummaryResult) => r.q3Ms ?? r.q2Ms ?? r.q1Ms ?? r.bestLapMs;
  const [p1, p2, p3] = classified;
  const out: string[] = [];
  if (!p1) return out;

  ids.add(p1.driverId);
  const poleMs = best(p1);
  const secondMs = p2 ? best(p2) : null;
  let pole = `Pole: ${p1.name} (${p1.team})`;
  if (poleMs != null) pole += ` · ${lapText(poleMs)}`;
  if (p2 && poleMs != null && secondMs != null && p1.q3Ms != null && p2.q3Ms != null) {
    ids.add(p2.driverId);
    pole += `, ikinci ${p2.name} ${gapText(secondMs - poleMs)}`;
  }
  out.push(`${pole}.`);
  if (p2 && p3) out.push(`İlk sıra: ${p1.name}, ${p2.name}; ikinci sıra: ${p3.name}${classified[3] ? `, ${classified[3].name}` : ""}.`);

  // Q3 is the top ten; below that, a Q2 time tells which stage a driver went out in.
  // (A Q3 driver may have no Q3 time, so the cut is by position, not by q3Ms.)
  const hasStages = results.some((r) => r.q2Ms != null);
  if (hasStages) {
    const below = classified.filter((r) => r.position! > Q3_CARS);
    const outQ1 = below.filter((r) => r.q2Ms == null);
    const outQ2 = below.filter((r) => r.q2Ms != null);
    if (outQ2.length) out.push(`2. bölümde elenenler: ${list(outQ2.map((r) => r.name))}.`);
    if (outQ1.length) out.push(`1. bölümde elenenler: ${list(outQ1.map((r) => r.name))}.`);
  }

  const noTime = results.filter((r) => r.position == null);
  if (noTime.length) out.push(`Zaman yapamayan: ${list(noTime.map((r) => r.name))}.`);
  return out;
}

function practiceLines(results: SummaryResult[], ids: Set<string>): string[] {
  const timed = results
    .filter((r) => r.bestLapMs != null)
    .sort((a, b) => a.bestLapMs! - b.bestLapMs!);
  const [p1, p2, p3] = timed;
  const out: string[] = [];
  if (!p1) return out;

  ids.add(p1.driverId);
  let line = `En hızlı: ${p1.name} (${p1.team}) · ${lapText(p1.bestLapMs!)}`;
  const rest = [p2, p3].filter(Boolean) as SummaryResult[];
  if (rest.length) {
    line += `; ardından ${rest.map((r) => `${r.name} ${gapText(r.bestLapMs! - p1.bestLapMs!)}`).join(", ")}`;
  }
  out.push(`${line}.`);

  const last = timed[timed.length - 1];
  if (timed.length > 3) out.push(`${timed.length} pilot zamanlı tur attı; ilk ile son arası ${gapText(last.bestLapMs! - p1.bestLapMs!).slice(1)}.`);
  return out;
}

/**
 * Builds the draft. `messages` is null when race control could not be read:
 * the event line is then left out instead of claiming a clean session.
 */
export function buildSessionSummary(
  kind: SummaryKind,
  results: SummaryResult[],
  messages: RaceControlMessage[] | null,
): SessionSummary | null {
  if (results.length === 0) return null;
  const ids = new Set<string>();
  const lines =
    kind === "race" ? raceLines(results, ids) : kind === "qualifying" ? qualifyingLines(results, ids) : practiceLines(results, ids);
  if (!lines.length) return null;
  const lastLap = Math.max(0, ...results.map((r) => r.laps ?? 0));
  lines.push(...eventLines(kind, messages, lastLap));
  return { lines, driverIds: [...ids] };
}

/** Tiptap document for the note editor: the draft as a list, then a line for the user. */
export function summaryToNoteDoc(summary: SessionSummary) {
  return {
    type: "doc" as const,
    content: [
      {
        type: "bulletList",
        content: summary.lines.map((text) => ({
          type: "listItem",
          content: [{ type: "paragraph", content: [{ type: "text", text }] }],
        })),
      },
      { type: "paragraph" },
    ],
  };
}
