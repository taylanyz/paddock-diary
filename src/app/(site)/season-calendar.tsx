import { connection } from "next/server";
import type { ReactNode } from "react";
import { SampleBadge, SectionHeading } from "@/components/ui";
import { getAnnouncedCalendar, getSeasonPosters, PlainPosterWall, WildPosterWall } from "@/features/circuit-posters";
import { formatWeekendRange, notePreview } from "@/server/queries/format";
import { getSeasonMeetings, getSeasonYears } from "@/server/queries/season";
import Link from "next/link";
import { Championships, getSeasonData } from "@/features/season-stats";
import { getSeasonPredictions, PredictionMarker, SeasonAccuracyStrip } from "@/features/predictions";

/** From this season on the calendar wears the wild posters. */
const WILD_FROM = 2027;

/** Season calendar as posters. Pass a year, or omit it for the latest season. */
export async function SeasonCalendar({ year }: { year?: number }) {
  await connection();
  const imported = await getSeasonYears();
  const selected = year ?? imported[0];

  if (selected == null) {
    return (
      <div className="rounded-lg border border-dashed border-subtle p-10 text-center">
        <p className="font-display text-2xl font-bold uppercase">Henüz sezon verisi yok</p>
        <p className="mt-2 text-sm text-muted">
          Örnek veriyle başlamak için: <code className="font-mono text-primary">npx tsx prisma/seed-sample.ts</code>
        </p>
      </div>
    );
  }

  // The season after the newest imported one, once its calendar is out.
  const nextYear = imported[0] + 1;
  const [meetings, posters, predictions, season, announced] = await Promise.all([
    getSeasonMeetings(selected),
    getSeasonPosters(selected),
    getSeasonPredictions(selected),
    getSeasonData(selected),
    getAnnouncedCalendar(nextYear),
  ]);
  const years = announced.length > 0 ? [nextYear, ...imported] : imported;
  const upcoming = selected === nextYear ? announced : [];
  const PosterWall = selected >= WILD_FROM ? WildPosterWall : PlainPosterWall;
  const predictionByMeeting = new Map(predictions.weekends.map((w) => [w.meetingId, w.score]));
  const anySample = meetings.some((m) => m.isSample);

  return (
    <section aria-labelledby="takvim-baslik" className="space-y-6">
      <SectionHeading
        id="takvim-baslik"
        eyebrow={`${meetings.length || upcoming.length} yarış haftası`}
        title={`${selected} Sezonu`}
        aside={
          <div className="flex flex-wrap items-center gap-2">
            {anySample && <SampleBadge />}
            {season.results.length > 0 && (
              <a
                href="#puan-durumu"
                className="flex min-h-11 items-center rounded-md border border-subtle px-4 text-sm font-bold hover:border-muted"
              >
                Puan durumu ↓
              </a>
            )}
            {years.length > 1 && (
              <nav aria-label="Sezon seç" className="flex gap-1">
                {years.map((y) => (
                  <Link
                    key={y}
                    href={`/sezon/${y}`}
                    aria-current={y === selected ? "page" : undefined}
                    className={`flex min-h-11 items-center rounded-md px-3 font-mono text-xs ${
                      y === selected ? "bg-raised text-amber" : "text-muted hover:text-primary"
                    }`}
                  >
                    {y}
                  </Link>
                ))}
              </nav>
            )}
          </div>
        }
      />

      {meetings.length > 0 && <SeasonAccuracyStrip data={predictions} />}

      {upcoming.length > 0 && (
        <>
          <p className="max-w-prose text-muted">
            Sezon henüz başlamadı. Saatler Türkiye saatiyle; kartlar pistin sayfasına gider, takvime ilk kez girecek pistlerin
            sayfası sezon içe aktarılınca açılır.
          </p>
          <PosterWall
            items={upcoming.map((r) => ({
              circuit: r.poster,
              caption: (
                <Caption
                  round={r.round}
                  dateText={formatWeekendRange(new Date(r.startDate), r.endDate ? new Date(r.endDate) : null)}
                  name={r.name}
                  isSprint={r.isSprint}
                />
              ),
            }))}
          />
        </>
      )}

      {meetings.length > 0 ? (
        <PosterWall
          items={meetings.map((m) => {
            const prediction = predictionByMeeting.get(m.id);
            const quote = notePreview(m.latestNote);
            return {
              circuit: posters.get(m.id)!,
              caption: (
                <Caption
                  round={m.round}
                  dateText={formatWeekendRange(m.startDate, m.endDate)}
                  name={m.name}
                  isSprint={m.isSprintWeekend}
                >
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    {(m.score != null || m.noteCount > 0) && (
                      <p className="flex items-baseline gap-3 font-mono text-[11px] uppercase tracking-widest text-muted">
                        {m.score != null && (
                          <span>
                            <span className="font-display text-2xl font-extrabold leading-none text-amber">{m.score}</span>/10
                            <span className="sr-only"> yarış puanı</span>
                          </span>
                        )}
                        {m.noteCount > 0 && <span>{m.noteCount} not</span>}
                      </p>
                    )}
                    {prediction && <PredictionMarker score={prediction} />}
                  </div>
                  {quote && <blockquote className="w-full font-serif text-[15px] italic leading-snug text-primary/80">“{quote}”</blockquote>}
                </Caption>
              ),
            };
          })}
        />
      ) : (
        upcoming.length === 0 && <p className="text-muted">Bu sezon için takvim yok.</p>
      )}

      {season.results.length > 0 && (
        <section aria-labelledby="puan-durumu" className="space-y-6 pt-8">
          <h2 id="puan-durumu" className="scroll-mt-20 font-display text-4xl font-extrabold uppercase leading-none">
            Puan durumu
          </h2>
          <Championships data={season} />
        </section>
      )}
    </section>
  );
}

/** What the poster does not say: round, weekend, Grand Prix, and the diary side of an imported week. */
function Caption({
  round,
  dateText,
  name,
  isSprint,
  children,
}: {
  round: number;
  dateText: string;
  name: string;
  isSprint: boolean;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 pt-3">
      <div className="min-w-0 flex-1">
        <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
          Tur {String(round).padStart(2, "0")} · {dateText}
          {isSprint && <span className="text-amber"> · Sprint</span>}
        </p>
        <p lang="en" className="mt-1 font-display text-xl font-bold uppercase leading-tight">
          {name}
        </p>
      </div>
      {children}
    </div>
  );
}

export function SeasonCalendarSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Takvim yükleniyor">
      <div className="h-12 w-64 animate-pulse rounded bg-surface" />
      <div className="grid gap-[22px] sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="aspect-[3/4.7] animate-pulse rounded bg-surface" />
        ))}
      </div>
    </div>
  );
}
