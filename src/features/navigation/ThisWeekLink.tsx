import Link from "next/link";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { isRaceWeek } from "@/lib/race-week";

/** Red "Bu hafta: …" button in the menu; renders nothing outside race weeks. */
export async function ThisWeekLink() {
  await connection();
  const now = new Date();
  const DAY = 86_400_000;
  const near = await db.meeting.findMany({
    where: { startDate: { gte: new Date(now.getTime() - 10 * DAY), lte: new Date(now.getTime() + 10 * DAY) } },
    orderBy: { startDate: "asc" },
    select: { seasonYear: true, round: true, name: true, startDate: true, endDate: true },
  });
  const week = near.find((m) => isRaceWeek(m.startDate, m.endDate, now));
  if (!week) return null;
  return (
    <Link
      href={`/sezon/${week.seasonYear}/${week.round}`}
      className="flex min-h-11 items-center rounded-md bg-red px-4 text-sm font-bold text-bg transition hover:brightness-110"
    >
      Bu hafta:&nbsp;<span lang="en">{week.name.replace(/\s*Grand Prix.*$/i, " GP")}</span>
    </Link>
  );
}
