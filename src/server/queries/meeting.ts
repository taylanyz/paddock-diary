import { db } from "@/lib/db";
import { SESSION_ORDER } from "./format";
import { isSampleId } from "./sample";

export type RaceWeek = NonNullable<Awaited<ReturnType<typeof getRaceWeek>>>;
export type RaceWeekSession = RaceWeek["sessions"][number];
export type RaceWeekResult = RaceWeekSession["results"][number];

/** One race weekend (Grand Prix page): circuit, sessions in running order, results. */
export async function getRaceWeek(year: number, round: number) {
  const meeting = await db.meeting.findUnique({
    where: { seasonYear_round: { seasonYear: year, round } },
    include: {
      circuit: true,
      rating: {
        include: {
          driverOfTheWeek: { select: { id: true, firstName: true, lastName: true, code: true } },
        },
      },
      sessions: {
        include: {
          results: {
            orderBy: [{ position: { sort: "asc", nulls: "last" } }],
            include: {
              driver: true,
              team: true,
            },
          },
        },
      },
    },
  });
  if (!meeting) return null;

  const sessions = [...meeting.sessions].sort(
    (a, b) => SESSION_ORDER.indexOf(a.type) - SESSION_ORDER.indexOf(b.type),
  );

  const [prev, next] = await Promise.all([
    db.meeting.findFirst({
      where: { seasonYear: year, round: { lt: round } },
      orderBy: { round: "desc" },
      select: { round: true, name: true },
    }),
    db.meeting.findFirst({
      where: { seasonYear: year, round: { gt: round } },
      orderBy: { round: "asc" },
      select: { round: true, name: true },
    }),
  ]);

  return {
    ...meeting,
    sessions,
    prev,
    next,
    isSample: isSampleId(meeting.id),
  };
}

/** "Bahreyn Grand Prix 2026" — for page metadata. */
export async function getRaceWeekTitle(year: number, round: number): Promise<string | null> {
  if (!Number.isInteger(year) || !Number.isInteger(round)) return null;
  const m = await db.meeting.findUnique({
    where: { seasonYear_round: { seasonYear: year, round } },
    select: { name: true },
  });
  return m ? `${m.name} ${year}` : null;
}
