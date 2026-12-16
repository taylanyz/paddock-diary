import { db } from "@/lib/db";
import { sessionCarNumbers } from "@/server/ingest/car-numbers";
import { openf1 } from "@/server/ingest/openf1";
import { driverStints, gapsToLeader, trackStatusPeriods, type Stint, type TrackStatusPeriod } from "./lib/race";

const FALLBACK_COLORS = ["#2FD3C0", "#FFB020", "#B79CFF", "#FF8A3D", "#9A9FAB"];

export type RaceDriver = {
  id: string;
  code: string;
  name: string;
  team: string;
  color: string;
  /** second car of a team: drawn dashed */
  dashed: boolean;
  position: number | null;
  status: string | null;
  /** gap to leader per lap, aligned with RaceStory.laps */
  gaps: (number | null)[];
  /** laps on which the car went through the pit lane */
  pitLaps: number[];
  stints: Stint[];
};

export type RaceStory = {
  laps: number[];
  drivers: RaceDriver[];
  periods: TrackStatusPeriod[];
};

/**
 * Everything the race story chart and tyre strip need for one race or sprint.
 * Four cached OpenF1 requests per session: laps, stints, pit, race_control.
 */
export async function getRaceStory(sessionId: string): Promise<RaceStory | null> {
  const session = await db.session.findUnique({
    where: { id: sessionId },
    select: {
      openf1SessionKey: true,
      meeting: { select: { openf1MeetingKey: true } },
      results: {
        orderBy: [{ position: { sort: "asc", nulls: "last" } }],
        select: {
          position: true,
          status: true,
          driver: { select: { id: true, code: true, firstName: true, lastName: true, permanentNo: true } },
          team: { select: { id: true, name: true, colorHex: true } },
        },
      },
    },
  });
  const sessionKey = session?.openf1SessionKey;
  if (!session || !sessionKey || session.results.length === 0) return null;

  const numbers = await sessionCarNumbers(
    session.meeting.openf1MeetingKey,
    sessionKey,
    session.results.map((r) => r.driver),
  );
  const [laps, stints, pits, messages] = await Promise.all([
    openf1.laps(sessionKey),
    openf1.stints(sessionKey),
    openf1.pit(sessionKey),
    openf1.raceControl(sessionKey),
  ]);
  if (laps.length === 0) return null;

  const table = gapsToLeader(laps);
  const lastLap = table.laps.length;
  const seenTeams = new Set<string>();

  const drivers: RaceDriver[] = session.results.map((r, i) => {
    const no = numbers.get(r.driver.id);
    const dashed = seenTeams.has(r.team.id);
    seenTeams.add(r.team.id);
    return {
      id: r.driver.id,
      code: r.driver.code ?? r.driver.lastName.slice(0, 3).toUpperCase(),
      name: `${r.driver.firstName} ${r.driver.lastName}`,
      team: r.team.name,
      color: r.team.colorHex ? `#${r.team.colorHex}` : FALLBACK_COLORS[i % FALLBACK_COLORS.length],
      dashed,
      position: r.position,
      status: r.status,
      gaps: (no != null ? table.gaps.get(no) : undefined) ?? table.laps.map(() => null),
      pitLaps: no != null ? pits.filter((p) => p.driver_number === no).map((p) => p.lap_number) : [],
      stints: no != null ? driverStints(stints.filter((s) => s.driver_number === no), lastLap) : [],
    };
  });

  return { laps: table.laps, drivers, periods: trackStatusPeriods(messages, lastLap) };
}
