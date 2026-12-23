import { cacheLife } from "next/cache";
import type { SessionType } from "@/generated/prisma/enums";
import { db } from "@/lib/db";
import { sessionCarNumbers } from "@/server/ingest/car-numbers";
import { cachedAt } from "@/server/ingest/http";
import { openf1, seasonRadioPath } from "@/server/ingest/openf1";
import { driverLapAt, radioListIsStale, type LapPhase } from "./lib/archive";

export type ArchiveClip = {
  url: string;
  /** ISO date */
  at: string;
  sessionId: string;
  sessionType: SessionType;
  /** races and sprints, when lap times are known */
  lap: LapPhase | null;
};
export type ArchiveWeek = { round: number; name: string; clips: ArchiveClip[] };
export type RadioArchive = {
  weeks: ArchiveWeek[];
  /** finished race weeks for which the source has no clip of any driver */
  missingWeeks: string[];
};

/** A driver's team radio clips of a whole season, newest race week first. */
export async function getDriverRadioArchive(driverId: string, year: number): Promise<RadioArchive | null> {
  "use cache";
  cacheLife("hours");

  const [driver, meetings] = await Promise.all([
    db.driver.findUnique({ where: { id: driverId }, select: { id: true, code: true, permanentNo: true } }),
    db.meeting.findMany({
      where: { seasonYear: year, openf1MeetingKey: { not: null } },
      orderBy: { round: "desc" },
      select: {
        round: true,
        name: true,
        openf1MeetingKey: true,
        sessions: { select: { id: true, type: true, startsAt: true, openf1SessionKey: true } },
      },
    }),
  ]);
  if (!driver) return null;

  const now = Date.now();
  const past = meetings.flatMap((m) => m.sessions.flatMap((s) => (s.startsAt && s.startsAt.getTime() <= now ? [s.startsAt] : [])));
  const latest = past.length ? new Date(Math.max(...past.map((d) => d.getTime()))) : null;
  const fetchedAt = await cachedAt("OPENF1", seasonRadioPath(year));
  const rows = await openf1.seasonRadio(year, { refresh: fetchedAt != null && radioListIsStale(fetchedAt, latest) });

  const weeks: ArchiveWeek[] = [];
  const missingWeeks: string[] = [];
  for (const m of meetings) {
    const ofWeek = rows.filter((r) => r.meeting_key === m.openf1MeetingKey && r.recording_url);
    if (ofWeek.length === 0) {
      if (m.sessions.some((s) => s.type === "RACE" && s.startsAt && s.startsAt.getTime() <= now)) missingWeeks.unshift(m.name);
      continue;
    }
    const clips: ArchiveClip[] = [];
    for (const s of m.sessions) {
      const key = s.openf1SessionKey;
      const ofSession = key ? ofWeek.filter((r) => r.session_key === key) : [];
      if (!key || ofSession.length === 0) continue;
      const number = (await sessionCarNumbers(m.openf1MeetingKey, key, [driver])).get(driver.id);
      const own = ofSession.filter((r) => r.driver_number === number);
      if (own.length === 0) continue;
      const laps = s.type === "RACE" || s.type === "SPRINT" ? await lapsOf(key, number!) : [];
      for (const r of own) {
        const at = Date.parse(r.date);
        if (!Number.isFinite(at)) continue;
        clips.push({
          url: r.recording_url,
          at: new Date(at).toISOString(),
          sessionId: s.id,
          sessionType: s.type,
          lap: driverLapAt(laps, at),
        });
      }
    }
    if (clips.length) weeks.push({ round: m.round, name: m.name, clips: clips.sort((a, b) => a.at.localeCompare(b.at)) });
  }
  return { weeks, missingWeeks };
}

/** Lap numbers are a bonus: without them the clips are still listed. */
async function lapsOf(sessionKey: number, driverNumber: number) {
  try {
    return (await openf1.laps(sessionKey)).filter((l) => l.driver_number === driverNumber);
  } catch (err) {
    console.error(`radio archive: laps ${sessionKey}`, err);
    return [];
  }
}
