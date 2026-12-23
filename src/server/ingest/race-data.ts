import { db } from "@/lib/db";
import { openf1 } from "./openf1";

/**
 * Put the pit stops and tyre stints of every finished race of a season into
 * ApiCache, so the season-wide summaries never wait for the OpenF1 rate limit.
 * Races already in the cache cost no request; returns warnings.
 */
export async function prefetchRaceData(year: number, log: (m: string) => void = () => {}): Promise<string[]> {
  const races = await db.session.findMany({
    where: {
      type: "RACE",
      openf1SessionKey: { not: null },
      results: { some: {} },
      meeting: { seasonYear: year },
    },
    orderBy: { meeting: { round: "asc" } },
    select: { openf1SessionKey: true, meeting: { select: { round: true, name: true } } },
  });
  const warnings: string[] = [];
  for (const r of races) {
    try {
      const [pits, stints] = await Promise.all([openf1.pit(r.openf1SessionKey!), openf1.stints(r.openf1SessionKey!)]);
      log(`  ${r.meeting.round}. ${r.meeting.name}: ${pits.length} pit, ${stints.length} stint`);
    } catch (err) {
      const w = `${r.meeting.name}: pit/lastik verisi alınamadı (${(err as Error).message})`;
      warnings.push(w);
      log(`! ${w}`);
    }
  }
  return warnings;
}
