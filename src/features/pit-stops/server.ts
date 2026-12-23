import { cacheLife } from "next/cache";
import { driverStints } from "@/features/race-story/lib/race";
import { db } from "@/lib/db";
import { sessionCarNumbers } from "@/server/ingest/car-numbers";
import { openf1 } from "@/server/ingest/openf1";
import { tyreStops, type RacePits } from "./lib/pits";

/**
 * Tyre stops and stints of every driver in every race of a season. Read from
 * ApiCache, which `npm run import` fills (see prefetchRaceData). A race whose
 * data cannot be read is left out.
 */
export async function getSeasonPits(year: number): Promise<RacePits[]> {
  "use cache";
  cacheLife("hours");

  const races = await db.session.findMany({
    where: { type: "RACE", openf1SessionKey: { not: null }, results: { some: {} }, meeting: { seasonYear: year } },
    orderBy: { meeting: { round: "asc" } },
    select: {
      openf1SessionKey: true,
      meeting: { select: { round: true, openf1MeetingKey: true } },
      results: { select: { teamId: true, driver: { select: { id: true, code: true, permanentNo: true } } } },
    },
  });

  const perRace = await Promise.all(
    races.map(async (race): Promise<RacePits[]> => {
      const key = race.openf1SessionKey!;
      try {
        const [numbers, pits, stints] = await Promise.all([
          sessionCarNumbers(race.meeting.openf1MeetingKey, key, race.results.map((r) => r.driver)),
          openf1.pit(key),
          openf1.stints(key),
        ]);
        const raceLaps = Math.max(0, ...stints.map((s) => s.lap_end ?? 0));
        if (raceLaps === 0) return [];
        return race.results.flatMap((r) => {
          const no = numbers.get(r.driver.id);
          const own = driverStints(stints.filter((s) => s.driver_number === no), raceLaps);
          if (own.length === 0) return [];
          return {
            round: race.meeting.round,
            driverId: r.driver.id,
            teamId: r.teamId,
            raceLaps,
            stints: own,
            stops: tyreStops(pits.filter((p) => p.driver_number === no), own),
          };
        });
      } catch (err) {
        console.error(`pit stops: session ${key}`, err);
        return [];
      }
    }),
  );
  return perRace.flat();
}
