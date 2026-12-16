import { Suspense } from "react";
import { SeasonCalendar, SeasonCalendarSkeleton } from "../season-calendar";

export const metadata = { title: "Sezon takvimi · Padok Günlüğü" };

/** Latest season's calendar. */
export default function LatestSeasonPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-6 pt-10">
      <Suspense fallback={<SeasonCalendarSkeleton />}>
        <SeasonCalendar />
      </Suspense>
    </div>
  );
}
