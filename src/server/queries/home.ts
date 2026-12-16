import { db } from "@/lib/db";
import { getRaceWeek } from "./meeting";
import { getSeasonMeetings, getSeasonYears } from "./season";

export type HomeData = NonNullable<Awaited<ReturnType<typeof getHomeData>>>;

/** Everything the home page shows, for the latest season in the database. */
export async function getHomeData(now = new Date()) {
  const [year] = await getSeasonYears();
  if (year == null) return null;

  const meetings = await getSeasonMeetings(year);
  const lastDone = [...meetings].reverse().find((m) => m.winner);
  const upcoming = meetings.find((m) => !m.winner && (m.endDate ?? m.startDate) >= startOfDay(now));

  const [nextWeek, lastWeek, standings, recentNotes, mySeason] = await Promise.all([
    upcoming ? getRaceWeek(year, upcoming.round) : null,
    lastDone ? getRaceWeek(year, lastDone.round) : null,
    getStandings(year),
    getRecentNotes(year, 4),
    getMySeason(year, meetings.length),
  ]);

  return { year, meetings, nextWeek, lastWeek, standings, recentNotes, mySeason };
}

function startOfDay(d: Date) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

/** Drivers' and constructors' points from race + sprint results. */
async function getStandings(year: number) {
  const results = await db.sessionResult.findMany({
    where: { session: { meeting: { seasonYear: year }, type: { in: ["RACE", "SPRINT"] } }, points: { gt: 0 } },
    select: {
      points: true,
      position: true,
      session: { select: { type: true, meeting: { select: { round: true } } } },
      driver: { select: { id: true, firstName: true, lastName: true, code: true, headshotUrl: true } },
      team: { select: { id: true, name: true, colorHex: true } },
    },
  });

  type Row = { points: number; wins: number; lastRound: number };
  const drivers = new Map<string, Row & { driver: (typeof results)[number]["driver"]; team: (typeof results)[number]["team"] }>();
  const teams = new Map<string, Row & { team: (typeof results)[number]["team"] }>();

  for (const r of results) {
    const pts = r.points ?? 0;
    const win = r.session.type === "RACE" && r.position === 1 ? 1 : 0;
    const round = r.session.meeting.round;
    const d = drivers.get(r.driver.id) ?? { points: 0, wins: 0, lastRound: 0, driver: r.driver, team: r.team };
    d.points += pts;
    d.wins += win;
    // Keep the team of the driver's latest result.
    if (round >= d.lastRound) {
      d.lastRound = round;
      d.team = r.team;
    }
    drivers.set(r.driver.id, d);
    const t = teams.get(r.team.id) ?? { points: 0, wins: 0, lastRound: 0, team: r.team };
    t.points += pts;
    t.wins += win;
    teams.set(r.team.id, t);
  }

  const byPoints = <T extends Row>(a: T, b: T) => b.points - a.points || b.wins - a.wins;
  return {
    drivers: [...drivers.values()].sort(byPoints),
    teams: [...teams.values()].sort(byPoints),
  };
}

async function getRecentNotes(year: number, take: number) {
  return db.note.findMany({
    where: { meeting: { seasonYear: year } },
    orderBy: { updatedAt: "desc" },
    take,
    select: {
      id: true,
      body: true,
      updatedAt: true,
      meeting: { select: { round: true, name: true } },
      session: { select: { type: true } },
      drivers: {
        select: { driver: { select: { id: true, lastName: true, code: true } } },
      },
    },
  });
}

async function getMySeason(year: number, totalRounds: number) {
  const [ratings, noteCount] = await Promise.all([
    db.raceRating.findMany({
      where: { meeting: { seasonYear: year } },
      select: {
        score: true,
        meeting: { select: { round: true, name: true } },
        driverOfTheWeek: { select: { id: true, firstName: true, lastName: true } },
      },
    }),
    db.note.count({ where: { meeting: { seasonYear: year } } }),
  ]);

  const avg = ratings.length ? ratings.reduce((s, r) => s + r.score, 0) / ratings.length : null;
  const best = [...ratings].sort((a, b) => b.score - a.score || a.meeting.round - b.meeting.round)[0] ?? null;

  const dotw = new Map<string, { name: string; count: number }>();
  for (const r of ratings) {
    if (!r.driverOfTheWeek) continue;
    const k = r.driverOfTheWeek.id;
    const e = dotw.get(k) ?? { name: `${r.driverOfTheWeek.firstName} ${r.driverOfTheWeek.lastName}`, count: 0 };
    e.count += 1;
    dotw.set(k, e);
  }
  const topDotw = [...dotw.values()].sort((a, b) => b.count - a.count)[0] ?? null;

  return { rated: ratings.length, totalRounds, avg, best, noteCount, topDotw };
}
