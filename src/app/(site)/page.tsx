import { Suspense } from "react";
import { SeasonCalendar, SeasonCalendarSkeleton } from "./season-calendar";

export default function HomePage() {
  return (
    <>
      <section className="py-14 sm:py-20">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-teal">Günlük + Veri</p>
        <h1 className="mt-3 max-w-3xl font-display text-6xl font-extrabold uppercase leading-[0.9] sm:text-7xl">
          Her yarış haftası, <span className="text-red">tek sayfada</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg text-muted">
          Seans sonuçları, pist haritası ve senin notların yan yana. Bir yarış haftası seç ve başla.
        </p>
      </section>
      <Suspense fallback={<SeasonCalendarSkeleton />}>
        <SeasonCalendar />
      </Suspense>
    </>
  );
}
