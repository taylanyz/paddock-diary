import type { SessionType } from "@/generated/prisma/enums";

/** Turkish labels and ordering for session types (CLAUDE.md §4.1). */
export const SESSION_LABELS: Record<SessionType, { short: string; long: string }> = {
  FP1: { short: "A1", long: "1. Antrenman" },
  FP2: { short: "A2", long: "2. Antrenman" },
  FP3: { short: "A3", long: "3. Antrenman" },
  SPRINT_QUALIFYING: { short: "SS", long: "Sprint Sıralama" },
  SPRINT: { short: "SPR", long: "Sprint" },
  QUALIFYING: { short: "SIR", long: "Sıralama" },
  RACE: { short: "YAR", long: "Yarış" },
};

export const SESSION_ORDER: SessionType[] = [
  "FP1",
  "FP2",
  "FP3",
  "SPRINT_QUALIFYING",
  "SPRINT",
  "QUALIFYING",
  "RACE",
];

export type SessionKind = "practice" | "qualifying" | "race";

export function sessionKind(type: SessionType): SessionKind {
  if (type === "QUALIFYING" || type === "SPRINT_QUALIFYING") return "qualifying";
  if (type === "RACE" || type === "SPRINT") return "race";
  return "practice";
}

/** 92345 → "1:32.345" */
export function formatLapMs(ms: number | null | undefined): string {
  if (ms == null) return "—";
  const m = Math.floor(ms / 60_000);
  const s = ((ms % 60_000) / 1000).toFixed(3).padStart(6, "0");
  return `${m}:${s}`;
}

const dateFmt = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", timeZone: "UTC" });
const dateLongFmt = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** "6–8 Mar" style weekend range (dates are stored as UTC days). */
export function formatWeekendRange(start: Date, end: Date | null): string {
  if (!end) return dateFmt.format(start);
  const sameMonth = start.getUTCMonth() === end.getUTCMonth();
  if (sameMonth) return `${start.getUTCDate()}–${dateFmt.format(end)}`;
  return `${dateFmt.format(start)} – ${dateFmt.format(end)}`;
}

export function formatDateLong(d: Date): string {
  return dateLongFmt.format(d);
}

/** Team colour from DB ("E8002D") to CSS, with a neutral fallback. */
export function teamColor(hex: string | null | undefined): string {
  return hex ? `#${hex.replace(/^#/, "")}` : "var(--text-muted)";
}

/**
 * Plain-text preview of a note body. The diary WP decides the storage format
 * (Tiptap JSON or HTML), so accept both and fall back to the raw string.
 */
export function notePreview(body: string | null | undefined, max = 140): string | null {
  if (!body) return null;
  let text = body;
  try {
    const doc = JSON.parse(body) as unknown;
    const parts: string[] = [];
    const walk = (n: unknown) => {
      if (!n || typeof n !== "object") return;
      const node = n as { text?: unknown; content?: unknown };
      if (typeof node.text === "string") parts.push(node.text);
      if (Array.isArray(node.content)) node.content.forEach(walk);
    };
    walk(doc);
    if (parts.length) text = parts.join(" ");
  } catch {
    text = body.replace(/<[^>]+>/g, " ");
  }
  text = text.replace(/\s+/g, " ").trim();
  if (!text) return null;
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}
