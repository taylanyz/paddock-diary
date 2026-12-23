import { cacheLife } from "next/cache";
import { trackStatusPeriods } from "@/features/race-story/lib/race";
import { db } from "@/lib/db";
import { sessionCarNumbers } from "@/server/ingest/car-numbers";
import { openf1 } from "@/server/ingest/openf1";
import { cleanLaps, qualiGap, racePace, type PaceRound, type RacePace } from "./lib/pace";

/**
 * Pace against the teammate(s) of a season, one row per round and teammate.
 * Qualifying times come from our results; race laps and race control from
 * OpenF1 through ApiCache.
 */
export async function getDriverPace(driverId: string, year: number): Promise<PaceRound[]> {
  "use cache";
  cacheLife("hours");

  const sessions = await db.session.findMany({
    where: {
      type: { in: ["QUALIFYING", "RACE"] },
      meeting: { seasonYear: year },
      results: { some: { driverId } },
    },
    orderBy: { meeting: { round: "asc" } },
    select: {
      type: true,
      openf1SessionKey: true,
      meeting: { select: { round: true, name: true, openf1MeetingKey: true } },
      results: {
        select: {
          driverId: true,
          teamId: true,
          q1Ms: true,
          q2Ms: true,
          q3Ms: true,
          driver: { select: { id: true, code: true, permanentNo: true } },
        },
      },
    },
  });

  const rows = new Map<string, PaceRound>();
  for (const s of sessions) {
    const own = s.results.find((r) => r.driverId === driverId)!;
    const mates = s.results.filter((r) => r.teamId === own.teamId && r.driverId !== driverId);
    if (mates.length === 0) continue;

    const race =
      s.type === "RACE" && s.openf1SessionKey
        ? await racePaces(s.meeting.openf1MeetingKey, s.openf1SessionKey, own.driver, mates.map((m) => m.driver))
        : new Map<string, RacePace | null>();

    for (const mate of mates) {
      const key = `${s.meeting.round}|${mate.driverId}`;
      const row = rows.get(key) ?? {
        round: s.meeting.round,
        name: s.meeting.name,
        mateId: mate.driverId,
        quali: null,
        race: null,
      };
      if (s.type === "QUALIFYING") row.quali = qualiGap(own, mate);
      else row.race = race.get(mate.driverId) ?? null;
      rows.set(key, row);
    }
  }
  return [...rows.values()].sort((a, b) => a.round - b.round);
}

type Driver = { id: string; code: string | null; permanentNo: number | null };

/** Race pace against each teammate; empty when OpenF1 has no laps for the race. */
async function racePaces(meetingKey: number | null, sessionKey: number, own: Driver, mates: Driver[]) {
  const out = new Map<string, RacePace | null>();
  try {
    const [numbers, laps, messages] = await Promise.all([
      sessionCarNumbers(meetingKey, sessionKey, [own, ...mates]),
      openf1.laps(sessionKey),
      openf1.raceControl(sessionKey),
    ]);
    if (laps.length === 0) return out;
    const lastLap = Math.max(...laps.map((l) => l.lap_number));
    const neutral = trackStatusPeriods(messages, lastLap);
    const cleanOf = (d: Driver) => cleanLaps(laps.filter((l) => l.driver_number === numbers.get(d.id)), neutral);
    const mine = cleanOf(own);
    for (const m of mates) out.set(m.id, racePace(mine, cleanOf(m)));
  } catch (err) {
    console.error(`pace: session ${sessionKey}`, err);
  }
  return out;
}
