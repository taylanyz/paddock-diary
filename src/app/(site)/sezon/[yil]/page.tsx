import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SeasonCalendar, SeasonCalendarSkeleton } from "../../season-calendar";

async function SeasonContent({ params }: { params: PageProps<"/sezon/[yil]">["params"] }) {
  const { yil } = await params;
  const year = Number(yil);
  if (!Number.isInteger(year) || year < 1950 || year > 2100) notFound();
  return <SeasonCalendar year={year} />;
}

export default function SeasonPage({ params }: PageProps<"/sezon/[yil]">) {
  return (
    <div className="mx-auto w-full max-w-7xl px-6 pt-10">
      <Suspense fallback={<SeasonCalendarSkeleton />}>
        <SeasonContent params={params} />
      </Suspense>
    </div>
  );
}
