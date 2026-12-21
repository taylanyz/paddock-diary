/**
 * Team radio clips: pure helpers shared by the server (mapping OpenF1 rows to
 * drivers) and the replay player (clips near a time, by driver, by lap).
 */

import { lapAt } from "@/features/replay/lib/replay";

export type RadioClip = {
  /** epoch ms of the clip (OpenF1 `date`) */
  at: number;
  number: number;
  driverId: string | null;
  code: string;
  name: string;
  /** "#RRGGBB" */
  color: string;
  /** OpenF1 recording_url (mp3 on livetiming.formula1.com) */
  url: string;
};

export type RadioCar = { number: number; driverId: string | null; code: string; name: string; color: string };

export const UNKNOWN_COLOR = "#9A9FAB";

/** OpenF1 rows → clips in time order; unknown car numbers keep "#NN" as code. */
export function toClips(
  rows: { driver_number: number; date: string; recording_url: string }[],
  cars: RadioCar[],
): RadioClip[] {
  const byNumber = new Map(cars.map((c) => [c.number, c]));
  const out: RadioClip[] = [];
  for (const r of rows) {
    const at = Date.parse(r.date);
    if (!Number.isFinite(at) || !r.recording_url) continue;
    const car = byNumber.get(r.driver_number);
    out.push({
      at,
      number: r.driver_number,
      driverId: car?.driverId ?? null,
      code: car?.code ?? `#${r.driver_number}`,
      name: car?.name ?? `#${r.driver_number}`,
      color: car?.color ?? UNKNOWN_COLOR,
      url: r.recording_url,
    });
  }
  return out.sort((a, b) => a.at - b.at);
}

/** Clips of the given car numbers; all clips when none are given. */
export function filterByNumbers<T extends { number: number }>(clips: T[], numbers: number[]): T[] {
  return numbers.length ? clips.filter((c) => numbers.includes(c.number)) : clips;
}

/** The last `count` clips at or before `time`, newest first (`t` = replay time). */
export function clipsUpTo<T extends { t: number }>(clips: T[], time: number, count: number): T[] {
  const out: T[] = [];
  for (let i = clips.length - 1; i >= 0 && out.length < count; i--) {
    if (clips[i].t <= time) out.push(clips[i]);
  }
  return out;
}

/** Clips the replay passed when moving from `from` (exclusive) to `to` (inclusive). */
export function clipsBetween<T extends { t: number }>(clips: T[], from: number, to: number): T[] {
  return clips.filter((c) => c.t > from && c.t <= to);
}

/** Leader's lap at replay time `t`; 0 before the start. */
export function clipLap(leaderLaps: number[], t: number): number {
  return lapAt(leaderLaps, t);
}
