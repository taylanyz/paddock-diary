import { cacheLife } from "next/cache";
import { openf1 } from "@/server/ingest/openf1";

export type SeasonOpener = {
  year: number;
  name: string;
  location: string | null;
  startDate: string;
  endDate: string | null;
  raceStart: string;
  testing: { startDate: string; endDate: string | null } | null;
};

/**
 * First race of a season that is not imported yet, from the OpenF1 calendar
 * (Jolpica publishes a new season later). Null when there is no calendar.
 * Not stored in ApiCache: a future calendar can still change.
 */
export async function getSeasonOpener(year: number): Promise<SeasonOpener | null> {
  "use cache";
  cacheLife("days");

  const [meetings, sessions] = await Promise.all([
    openf1.meetings(year, { store: false }),
    openf1.sessions(year, { store: false }),
  ]);
  const sorted = meetings
    .filter((m) => !m.is_cancelled)
    .sort((a, b) => Date.parse(a.date_start) - Date.parse(b.date_start));
  const isTest = (name: string) => /test/i.test(name);
  const opener = sorted.find((m) => !isTest(m.meeting_name));
  if (!opener) return null;
  const race = sessions.find(
    (s) => s.meeting_key === opener.meeting_key && s.session_name === "Race" && !s.is_cancelled,
  );
  if (!race) return null;
  const testing = sorted.find((m) => isTest(m.meeting_name));
  return {
    year,
    name: opener.meeting_name,
    location: [...new Set([opener.location, opener.country_name])].filter(Boolean).join(", ") || null,
    startDate: opener.date_start,
    endDate: opener.date_end ?? null,
    raceStart: race.date_start,
    testing: testing ? { startDate: testing.date_start, endDate: testing.date_end ?? null } : null,
  };
}
