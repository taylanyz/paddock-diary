import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import type { SessionType } from "@/generated/prisma/enums";
import { searchTerms } from "./lib/text";

/** A driver tag on a result card, with the team colour of that race week. */
export type HitDriver = {
  id: string;
  code: string | null;
  firstName: string;
  lastName: string;
  teamName: string | null;
  teamColorHex: string | null;
};

export type NoteHit = {
  id: string;
  meetingId: string;
  meetingName: string;
  year: number;
  round: number;
  startDate: Date;
  sessionType: SessionType | null;
  lap: number | null;
  createdAt: Date;
  body: string;
  bodyText: string;
  hasRadio: boolean;
  drivers: HitDriver[];
};

const SESSION_TYPES: SessionType[] = ["FP1", "FP2", "FP3", "SPRINT_QUALIFYING", "SPRINT", "QUALIFYING", "RACE"];
/** Session filter value for weekend-level notes (no session). */
export const WEEKEND_SESSION = "HAFTA";

export type SearchFilters = {
  q: string;
  driverId: string | null;
  teamId: string | null;
  year: number | null;
  session: SessionType | typeof WEEKEND_SESSION | null;
  radio: boolean;
};

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Reads the GET form (?q=&pilot=&takim=&sezon=&seans=&telsiz=1); bad values are ignored. */
export function parseSearchParams(sp: Record<string, string | string[] | undefined>): SearchFilters {
  const id = (v: string) => (/^[\w-]{1,64}$/.test(v) ? v : null);
  const yearNum = Number(one(sp.sezon));
  const session = one(sp.seans);
  return {
    q: one(sp.q).slice(0, 200).trim(),
    driverId: id(one(sp.pilot)),
    teamId: id(one(sp.takim)),
    year: Number.isInteger(yearNum) && yearNum >= 1950 && yearNum <= 2100 ? yearNum : null,
    session:
      session === WEEKEND_SESSION
        ? WEEKEND_SESSION
        : SESSION_TYPES.includes(session as SessionType)
          ? (session as SessionType)
          : null,
    radio: one(sp.telsiz) === "1",
  };
}

export function hasAnyFilter(f: SearchFilters): boolean {
  return Boolean(f.q || f.driverId || f.teamId || f.year || f.session || f.radio);
}

/**
 * Notes tagging a driver who drove for the team in that race week
 * (team tags are derived from SessionResult.teamId, not stored).
 */
async function teamNoteWhere(teamId: string): Promise<Prisma.NoteWhereInput> {
  const rows = await db.sessionResult.findMany({
    where: { teamId },
    select: { driverId: true, session: { select: { meetingId: true } } },
  });
  const byMeeting = new Map<string, Set<string>>();
  for (const r of rows) {
    const set = byMeeting.get(r.session.meetingId) ?? new Set<string>();
    set.add(r.driverId);
    byMeeting.set(r.session.meetingId, set);
  }
  if (byMeeting.size === 0) return { id: { in: [] } };
  return {
    OR: [...byMeeting].map(([meetingId, ids]) => ({
      meetingId,
      drivers: { some: { driverId: { in: [...ids] } } },
    })),
  };
}

async function filtersToWhere(f: SearchFilters): Promise<Prisma.NoteWhereInput> {
  const and: Prisma.NoteWhereInput[] = searchTerms(f.q).map((t) => ({ bodySearch: { contains: t } }));
  if (f.driverId) and.push({ drivers: { some: { driverId: f.driverId } } });
  if (f.teamId) and.push(await teamNoteWhere(f.teamId));
  if (f.year) and.push({ meeting: { seasonYear: f.year } });
  if (f.session === WEEKEND_SESSION) and.push({ sessionId: null });
  else if (f.session) and.push({ session: { type: f.session } });
  if (f.radio) and.push({ radioUrl: { not: null } });
  return and.length ? { AND: and } : {};
}

/** Team of each driver per race week; the race entry wins over other sessions. */
async function teamsByWeek(pairs: { meetingId: string; driverId: string }[]) {
  const map = new Map<string, { teamId: string; name: string; colorHex: string | null }>();
  if (pairs.length === 0) return map;
  const rows = await db.sessionResult.findMany({
    where: {
      session: { meetingId: { in: [...new Set(pairs.map((p) => p.meetingId))] } },
      driverId: { in: [...new Set(pairs.map((p) => p.driverId))] },
    },
    select: {
      driverId: true,
      session: { select: { meetingId: true, type: true } },
      team: { select: { id: true, name: true, colorHex: true } },
    },
  });
  for (const r of rows) {
    const key = `${r.session.meetingId}:${r.driverId}`;
    if (map.has(key) && r.session.type !== "RACE") continue;
    map.set(key, { teamId: r.team.id, name: r.team.name, colorHex: r.team.colorHex });
  }
  return map;
}

async function findHits(where: Prisma.NoteWhereInput, take = 200): Promise<NoteHit[]> {
  const notes = await db.note.findMany({
    where,
    take,
    orderBy: [{ meeting: { startDate: "desc" } }, { createdAt: "desc" }],
    select: {
      id: true,
      meetingId: true,
      lap: true,
      createdAt: true,
      body: true,
      bodyText: true,
      radioUrl: true,
      meeting: { select: { name: true, seasonYear: true, round: true, startDate: true } },
      session: { select: { type: true } },
      drivers: {
        select: { driver: { select: { id: true, code: true, firstName: true, lastName: true } } },
      },
    },
  });
  const teams = await teamsByWeek(
    notes.flatMap((n) => n.drivers.map((d) => ({ meetingId: n.meetingId, driverId: d.driver.id }))),
  );
  return notes.map((n) => ({
    id: n.id,
    meetingId: n.meetingId,
    meetingName: n.meeting.name,
    year: n.meeting.seasonYear,
    round: n.meeting.round,
    startDate: n.meeting.startDate,
    sessionType: n.session?.type ?? null,
    lap: n.lap,
    createdAt: n.createdAt,
    body: n.body,
    bodyText: n.bodyText,
    hasRadio: n.radioUrl != null,
    drivers: n.drivers
      .map(({ driver }) => {
        const team = teams.get(`${n.meetingId}:${driver.id}`);
        return { ...driver, teamName: team?.name ?? null, teamColorHex: team?.colorHex ?? null };
      })
      .sort((a, b) => a.lastName.localeCompare(b.lastName, "tr")),
  }));
}

export async function searchNotes(f: SearchFilters, take?: number): Promise<NoteHit[]> {
  return findHits(await filtersToWhere(f), take);
}

/** Options for the filter selects: only drivers, teams and seasons that appear in notes. */
export async function getSearchOptions() {
  const notes = await db.note.findMany({
    select: {
      meetingId: true,
      meeting: { select: { seasonYear: true } },
      drivers: { select: { driver: { select: { id: true, firstName: true, lastName: true } } } },
    },
  });
  const drivers = new Map<string, { id: string; name: string; lastName: string }>();
  const pairs: { meetingId: string; driverId: string }[] = [];
  for (const n of notes) {
    for (const { driver } of n.drivers) {
      drivers.set(driver.id, { id: driver.id, name: `${driver.firstName} ${driver.lastName}`, lastName: driver.lastName });
      pairs.push({ meetingId: n.meetingId, driverId: driver.id });
    }
  }
  const teams = new Map<string, { id: string; name: string }>();
  for (const t of (await teamsByWeek(pairs)).values()) teams.set(t.teamId, { id: t.teamId, name: t.name });
  return {
    drivers: [...drivers.values()].sort((a, b) => a.lastName.localeCompare(b.lastName, "tr")),
    teams: [...teams.values()].sort((a, b) => a.name.localeCompare(b.name, "tr")),
    years: [...new Set(notes.map((n) => n.meeting.seasonYear))].sort((a, b) => b - a),
  };
}

/* ───────────── Driver page ───────────── */

export async function getDriverPage(driverId: string) {
  const driver = await db.driver.findUnique({
    where: { id: driverId },
    select: {
      id: true,
      code: true,
      permanentNo: true,
      firstName: true,
      lastName: true,
      nationality: true,
      headshotUrl: true,
    },
  });
  if (!driver) return null;
  const [latest, notes, dotw] = await Promise.all([
    db.sessionResult.findFirst({
      where: { driverId },
      orderBy: { session: { meeting: { startDate: "desc" } } },
      select: { team: { select: { id: true, name: true, colorHex: true } } },
    }),
    findHits({ drivers: { some: { driverId } } }, 500),
    db.raceRating.findMany({
      where: { driverOfTheWeekId: driverId },
      orderBy: { meeting: { startDate: "desc" } },
      select: { meeting: { select: { name: true, seasonYear: true, round: true } } },
    }),
  ]);
  return {
    driver,
    team: latest?.team ?? null,
    notes,
    driverOfTheWeek: dotw.map((r) => r.meeting),
  };
}

/* ───────────── Team page ───────────── */

export async function getTeamPage(teamId: string) {
  const team = await db.team.findUnique({ where: { id: teamId }, select: { id: true, name: true, colorHex: true } });
  if (!team) return null;
  const rows = await db.sessionResult.findMany({
    where: { teamId },
    select: {
      driverId: true,
      driver: { select: { id: true, code: true, firstName: true, lastName: true } },
      session: { select: { meetingId: true, meeting: { select: { startDate: true } } } },
    },
  });
  const weekDriver = new Set(rows.map((r) => `${r.session.meetingId}:${r.driverId}`));
  // Drivers that raced for the team, most recent first.
  const lastSeen = new Map<string, { driver: (typeof rows)[number]["driver"]; at: number }>();
  for (const r of rows) {
    const at = r.session.meeting.startDate.getTime();
    if ((lastSeen.get(r.driverId)?.at ?? -1) < at) lastSeen.set(r.driverId, { driver: r.driver, at });
  }

  const [notes, ratings] = await Promise.all([
    findHits(await teamNoteWhere(teamId), 500),
    db.raceRating.findMany({
      where: { driverOfTheWeekId: { in: [...lastSeen.keys()] } },
      select: { meetingId: true, driverOfTheWeekId: true },
    }),
  ]);
  return {
    team,
    drivers: [...lastSeen.values()].sort((a, b) => b.at - a.at).map((d) => d.driver),
    notes,
    // Driver of the week while driving for this team that weekend.
    driverOfTheWeekCount: ratings.filter((r) => weekDriver.has(`${r.meetingId}:${r.driverOfTheWeekId}`)).length,
  };
}

/** Groups hits by race week, keeping the order (newest week first). */
export function groupByWeek(hits: NoteHit[]) {
  const groups: { meetingId: string; meetingName: string; year: number; round: number; notes: NoteHit[] }[] = [];
  for (const h of hits) {
    const last = groups[groups.length - 1];
    if (last?.meetingId === h.meetingId) last.notes.push(h);
    else groups.push({ meetingId: h.meetingId, meetingName: h.meetingName, year: h.year, round: h.round, notes: [h] });
  }
  return groups;
}

/** Page titles (cached by the pages' generateMetadata). */
export async function getDriverName(driverId: string) {
  const d = await db.driver.findUnique({ where: { id: driverId }, select: { firstName: true, lastName: true } });
  return d ? `${d.firstName} ${d.lastName}` : null;
}

export async function getTeamName(teamId: string) {
  return (await db.team.findUnique({ where: { id: teamId }, select: { name: true } }))?.name ?? null;
}
