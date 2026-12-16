import { db } from "@/lib/db";
import { isSampleId } from "./sample";

export type SeasonMeeting = Awaited<ReturnType<typeof getSeasonMeetings>>[number];

/** Seasons that have at least one meeting, newest first. */
export async function getSeasonYears(): Promise<number[]> {
  const seasons = await db.season.findMany({
    where: { meetings: { some: {} } },
    orderBy: { year: "desc" },
    select: { year: true },
  });
  return seasons.map((s) => s.year);
}

/** Calendar for one season, in round order, with what a race-week card needs. */
export async function getSeasonMeetings(year: number) {
  const meetings = await db.meeting.findMany({
    where: { seasonYear: year },
    orderBy: { round: "asc" },
    select: {
      id: true,
      round: true,
      name: true,
      startDate: true,
      endDate: true,
      isSprintWeekend: true,
      circuit: { select: { id: true, name: true, locality: true, country: true } },
      rating: { select: { score: true } },
      _count: { select: { notes: true } },
      notes: {
        orderBy: { updatedAt: "desc" },
        take: 1,
        select: { body: true },
      },
      sessions: {
        where: { type: "RACE" },
        select: {
          results: {
            where: { position: 1 },
            select: {
              driver: { select: { id: true, code: true, firstName: true, lastName: true } },
              team: { select: { id: true, name: true, colorHex: true } },
            },
          },
        },
      },
    },
  });

  return meetings.map((m) => {
    const winner = m.sessions[0]?.results[0] ?? null;
    return {
      id: m.id,
      round: m.round,
      name: m.name,
      startDate: m.startDate,
      endDate: m.endDate,
      isSprintWeekend: m.isSprintWeekend,
      circuit: m.circuit,
      score: m.rating?.score ?? null,
      noteCount: m._count.notes,
      latestNote: m.notes[0]?.body ?? null,
      winner,
      isSample: isSampleId(m.id),
    };
  });
}
