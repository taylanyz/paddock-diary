import { db } from "@/lib/db";
import {
  isLocked,
  scoreWeekend,
  seasonAccuracy,
  type Actuals,
  type PredictionKind,
  type WeekendScore,
} from "./lib/scoring";

export type PredictionDriver = {
  id: string;
  code: string | null;
  firstName: string;
  lastName: string;
  teamName: string | null;
  teamColorHex: string | null;
};

type SessionRow = {
  type: string;
  startsAt: Date | null;
  results: { position: number | null; driverId: string }[];
};

function actualsFrom(sessions: SessionRow[]): Actuals {
  const quali = sessions.find((s) => s.type === "QUALIFYING");
  const race = sessions.find((s) => s.type === "RACE");
  const at = (s: SessionRow | undefined, pos: number) => s?.results.find((r) => r.position === pos)?.driverId ?? null;
  return {
    pole: at(quali, 1),
    podium: [at(race, 1), at(race, 2), at(race, 3)],
  };
}

function startsFrom(sessions: SessionRow[]) {
  return {
    QUALIFYING: sessions.find((s) => s.type === "QUALIFYING")?.startsAt ?? null,
    RACE: sessions.find((s) => s.type === "RACE")?.startsAt ?? null,
  };
}

/** Everything the weekend panel needs: picks, scoring, session starts and drivers. */
export async function getMeetingPredictions(meetingId: string) {
  const meeting = await db.meeting.findUnique({
    where: { id: meetingId },
    select: {
      id: true,
      predictions: { select: { kind: true, driverId: true, createdAt: true } },
      sessions: {
        where: { type: { in: ["QUALIFYING", "RACE"] } },
        select: {
          type: true,
          startsAt: true,
          results: {
            where: { position: { gte: 1, lte: 3 } },
            select: { position: true, driverId: true },
          },
        },
      },
    },
  });
  if (!meeting) return null;

  const starts = startsFrom(meeting.sessions);
  const picks = meeting.predictions.map((p) => ({
    kind: p.kind as PredictionKind,
    driverId: p.driverId,
    createdAt: p.createdAt,
  }));
  const score = scoreWeekend(picks, actualsFrom(meeting.sessions), starts);
  const drivers = await getWeekendDrivers(meetingId, [
    ...picks.map((p) => p.driverId),
    ...score.picks.map((p) => p.actualId).filter((x): x is string => !!x),
  ]);
  const now = new Date();
  const started = { QUALIFYING: isLocked(starts.QUALIFYING, now), RACE: isLocked(starts.RACE, now) };
  return { meetingId, starts, started, score, drivers };
}

/**
 * Drivers of the weekend (any session result) with their team colour, sorted by
 * surname. Falls back to every known driver when the weekend has no results.
 * `mustInclude` keeps already picked drivers in the list.
 */
async function getWeekendDrivers(meetingId: string, mustInclude: string[]): Promise<PredictionDriver[]> {
  const results = await db.sessionResult.findMany({
    where: { session: { meetingId } },
    select: {
      driver: {
        select: { id: true, code: true, firstName: true, lastName: true },
      },
      team: { select: { name: true, colorHex: true } },
      session: { select: { type: true } },
    },
  });
  const byId = new Map<string, PredictionDriver>();
  for (const r of results) {
    if (byId.has(r.driver.id) && r.session.type !== "RACE") continue;
    byId.set(r.driver.id, {
      ...r.driver,
      teamName: r.team.name,
      teamColorHex: r.team.colorHex,
    });
  }
  const missing = byId.size === 0 ? undefined : mustInclude.filter((id) => !byId.has(id));
  if (missing === undefined || missing.length) {
    const rows = await db.driver.findMany({
      where: missing ? { id: { in: missing } } : undefined,
      select: { id: true, code: true, firstName: true, lastName: true },
    });
    for (const d of rows) byId.set(d.id, { ...d, teamName: null, teamColorHex: null });
  }
  return [...byId.values()].sort((a, b) => a.lastName.localeCompare(b.lastName, "tr"));
}

export type SeasonMeetingPrediction = {
  meetingId: string;
  round: number;
  score: WeekendScore;
};

/** Per-weekend scores and the season accuracy for one season. */
export async function getSeasonPredictions(year: number) {
  const meetings = await db.meeting.findMany({
    where: { seasonYear: year, predictions: { some: {} } },
    orderBy: { round: "asc" },
    select: {
      id: true,
      round: true,
      predictions: { select: { kind: true, driverId: true, createdAt: true } },
      sessions: {
        where: { type: { in: ["QUALIFYING", "RACE"] } },
        select: {
          type: true,
          startsAt: true,
          results: {
            where: { position: { gte: 1, lte: 3 } },
            select: { position: true, driverId: true },
          },
        },
      },
    },
  });
  const weekends: SeasonMeetingPrediction[] = meetings.map((m) => ({
    meetingId: m.id,
    round: m.round,
    score: scoreWeekend(
      m.predictions.map((p) => ({
        kind: p.kind as PredictionKind,
        driverId: p.driverId,
        createdAt: p.createdAt,
      })),
      actualsFrom(m.sessions),
      startsFrom(m.sessions),
    ),
  }));
  return { weekends, accuracy: seasonAccuracy(weekends.map((w) => w.score)) };
}
