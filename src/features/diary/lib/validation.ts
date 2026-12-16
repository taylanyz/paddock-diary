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

export function parseIdList(raw: unknown, what?: string): string[] {
  if (!Array.isArray(raw)) return [];
  if (raw.length > 40) throw new DiaryInputError("Çok fazla pilot etiketi.");
  return [...new Set(raw.map((x) => parseId(x, what)))];
}
