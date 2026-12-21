import { cacheLife } from "next/cache";
import { db } from "@/lib/db";
import type { SeasonResult } from "./lib/season";

export type SeasonDriver = {
  id: string;
  code: string | null;
  firstName: string;
  lastName: string;
  headshotUrl: string | null;
  permanentNo: number | null;
};
export type SeasonTeam = { id: string; name: string; colorHex: string | null };
export type SeasonMeeting = { round: number; name: string; country: string | null };

export type SeasonData = {
  year: number;
  results: SeasonResult[];
  drivers: Record<string, SeasonDriver>;
  teams: Record<string, SeasonTeam>;
  meetings: SeasonMeeting[];
};

/** Latest season that has any race result (null when nothing is imported yet). */
export async function latestSeasonYear(): Promise<number | null> {
  const m = await db.meeting.findFirst({
    where: { sessions: { some: { type: "RACE", results: { some: {} } } } },
    orderBy: [{ seasonYear: "desc" }],
    select: { seasonYear: true },
  });
  return m?.seasonYear ?? null;
}

/**
 * Every qualifying, sprint and race result of a season with the drivers,
 * teams and race weeks they refer to. Results of past rounds do not change,
 * so this is cached for hours (the import refreshes the season anyway).
 */
export async function getSeasonData(year: number): Promise<SeasonData> {
  "use cache";
  cacheLife("hours");

  const [rows, meetings] = await Promise.all([
    db.sessionResult.findMany({
      where: { session: { meeting: { seasonYear: year }, type: { in: ["RACE", "SPRINT", "QUALIFYING"] } } },
      select: {
        position: true,
        grid: true,
        status: true,
        points: true,
        session: { select: { type: true, meeting: { select: { round: true } } } },
        driver: { select: { id: true, code: true, firstName: true, lastName: true, headshotUrl: true, permanentNo: true } },
        team: { select: { id: true, name: true, colorHex: true } },
      },
    }),
    db.meeting.findMany({
      where: { seasonYear: year },
      orderBy: { round: "asc" },
      select: { round: true, name: true, circuit: { select: { country: true } } },
    }),
  ]);

  const drivers: Record<string, SeasonDriver> = {};
  const teams: Record<string, SeasonTeam> = {};
  const results: SeasonResult[] = rows.map((r) => {
    drivers[r.driver.id] = r.driver;
    teams[r.team.id] = r.team;
    return {
      round: r.session.meeting.round,
      kind: r.session.type as SeasonResult["kind"],
      driverId: r.driver.id,
      teamId: r.team.id,
      position: r.position,
      grid: r.grid,
      status: r.status,
      points: r.points ?? 0,
    };
  });

  return {
    year,
    results,
    drivers,
    teams,
    meetings: meetings.map((m) => ({ round: m.round, name: m.name, country: m.circuit.country })),
  };
}
