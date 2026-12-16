/** Input checks shared by the diary server actions. Pure and testable. */

import { DiaryInputError } from "./errors";

export const SCORE_MIN = 1;
export const SCORE_MAX = 10;

export function parseScore(raw: unknown): number {
  const n = typeof raw === "string" ? Number(raw) : raw;
  if (typeof n !== "number" || !Number.isInteger(n) || n < SCORE_MIN || n > SCORE_MAX) {
    throw new DiaryInputError(`Puan ${SCORE_MIN} ile ${SCORE_MAX} arasında bir tam sayı olmalı.`);
  }
  return n;
}

/** A cuid/Jolpica-style id: short, no whitespace. */
export function parseId(raw: unknown, what = "Kayıt"): string {
  if (typeof raw !== "string" || !/^[A-Za-z0-9_-]{1,64}$/.test(raw)) {
    throw new DiaryInputError(`${what} bulunamadı.`);
  }
  return raw;
}

export function parseOptionalId(raw: unknown, what?: string): string | null {
  if (raw === null || raw === undefined || raw === "") return null;
  return parseId(raw, what);
}

export const LAP_MAX = 99;

/** Optional lap number on a note: empty → null, else 1–99. */
export function parseLap(raw: unknown): number | null {
  if (raw === null || raw === undefined || raw === "") return null;
  const n = typeof raw === "string" ? Number(raw) : raw;
  if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > LAP_MAX) {
    throw new DiaryInputError(`Tur 1 ile ${LAP_MAX} arasında bir sayı olmalı.`);
  }
  return n;
}

export function parseIdList(raw: unknown, what?: string): string[] {
  if (!Array.isArray(raw)) return [];
  if (raw.length > 40) throw new DiaryInputError("Çok fazla pilot etiketi.");
  return [...new Set(raw.map((x) => parseId(x, what)))];
}

/** Team radio recordings come from F1 live timing (OpenF1 `recording_url`). */
const RADIO_HOST = "livetiming.formula1.com";

export type RadioInput = { url: string; at: Date; driverId: string | null };

/**
 * Optional team radio clip on a note: null/undefined → null, else an object
 * with an https mp3 URL on F1 live timing, a valid date and an optional driver id.
 */
export function parseRadio(raw: unknown): RadioInput | null {
  if (raw === null || raw === undefined) return null;
  const bad = () => new DiaryInputError("Telsiz kaydı geçersiz.");
  if (typeof raw !== "object") throw bad();
  const r = raw as { url?: unknown; at?: unknown; driverId?: unknown };

  if (typeof r.url !== "string" || r.url.length > 500) throw bad();
  let url: URL;
  try {
    url = new URL(r.url);
  } catch {
    throw bad();
  }
  if (url.protocol !== "https:" || url.hostname !== RADIO_HOST || !url.pathname.toLowerCase().endsWith(".mp3")) {
    throw bad();
  }

  const at = typeof r.at === "string" || typeof r.at === "number" ? new Date(r.at) : null;
  const year = at?.getUTCFullYear() ?? NaN;
  if (!at || !(year >= 2018 && year <= 2100)) throw bad();

  return { url: url.toString(), at, driverId: parseOptionalId(r.driverId, "Pilot") };
}
