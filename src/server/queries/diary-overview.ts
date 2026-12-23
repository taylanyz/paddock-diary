import { db } from "@/lib/db";
import { getSeasonPredictions } from "@/features/predictions";

/** Race weeks with anything personal (note, rating or prediction), newest season first. */
export async function getDiaryOverview() {
  const meetings = await db.meeting.findMany({
    where: { OR: [{ notes: { some: {} } }, { rating: { isNot: null } }, { predictions: { some: {} } }] },
    orderBy: [{ seasonYear: "desc" }, { round: "desc" }],
    select: {
      id: true,
      seasonYear: true,
      round: true,
      name: true,
      startDate: true,
      endDate: true,
      rating: {
        select: { score: true, driverOfTheWeek: { select: { id: true, firstName: true, lastName: true } } },
      },
      _count: { select: { notes: true } },
    },
  });

  const years = [...new Set(meetings.map((m) => m.seasonYear))];
  const seasons = await Promise.all(
    years.map(async (year) => {
      const predictions = await getSeasonPredictions(year);
      const byMeeting = new Map(predictions.weekends.map((w) => [w.meetingId, w.score]));
      return {
        year,
        predictions,
        weeks: meetings
          .filter((m) => m.seasonYear === year)
          .map((m) => ({ ...m, noteCount: m._count.notes, prediction: byMeeting.get(m.id) ?? null })),
      };
    }),
  );

  const scores = meetings.flatMap((m) => (m.rating ? [m.rating.score] : []));
  return {
    seasons,
    noteCount: meetings.reduce((n, m) => n + m._count.notes, 0),
    ratedCount: scores.length,
    averageScore: scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null,
    predictedCount: seasons.reduce((n, s) => n + s.predictions.weekends.length, 0),
  };
}
