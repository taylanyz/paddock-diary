/** "1:29.708" | "29.708" | "1:31:44.742" → milliseconds. Returns null for empty/invalid. */
export function lapTimeToMs(text: string | undefined | null): number | null {
  if (!text) return null;
  const parts = text.trim().split(":");
  if (parts.some((p) => p === "" || Number.isNaN(Number(p)))) return null;
  let seconds = 0;
  for (const p of parts) seconds = seconds * 60 + Number(p);
  return Math.round(seconds * 1000);
}

export const secondsToMs = (s: number | null | undefined) =>
  typeof s === "number" && Number.isFinite(s) ? Math.round(s * 1000) : null;

/** Jolpica gives date "2026-03-08" and time "04:00:00Z" separately. */
export function jolpicaDateTime(date?: string, time?: string): Date | null {
  if (!date) return null;
  return new Date(time ? `${date}T${time.endsWith("Z") ? time : `${time}Z`}` : `${date}T00:00:00Z`);
}

export const toInt = (v: string | number | undefined | null) => {
  if (v === undefined || v === null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : null;
};
export const toFloat = (v: string | number | undefined | null) => {
  if (v === undefined || v === null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
