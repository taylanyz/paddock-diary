import { connection } from "next/server";
import { RaceWeekCard, SampleBadge, SectionHeading } from "@/components/ui";
import { formatWeekendRange, notePreview, teamColor } from "@/server/queries/format";
import { getSeasonMeetings, getSeasonYears } from "@/server/queries/season";
import Link from "next/link";
import { Championships, getSeasonData } from "@/features/season-stats";
import { getSeasonPredictions, PredictionMarker, SeasonAccuracyStrip } from "@/features/predictions";

/** Season calendar grid. Pass a year, or omit it for the latest season. */
export async function SeasonCalendar({ year }: { year?: number }) {
  await connection();
  const years = await getSeasonYears();
  const selected = year ?? years[0];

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

  const [meetings, predictions, season] = await Promise.all([
    getSeasonMeetings(selected),
    getSeasonPredictions(selected),
    getSeasonData(selected),
  ]);
  const predictionByMeeting = new Map(predictions.weekends.map((w) => [w.meetingId, w.score]));
  const anySample = meetings.some((m) => m.isSample);

  return (
    <section aria-labelledby="takvim-baslik" className="space-y-6">
      <SectionHeading
        id="takvim-baslik"
        eyebrow={`${meetings.length} yarış haftası`}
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

      {meetings.length === 0 ? (
        <p className="text-muted">Bu sezon için takvim yok.</p>
      ) : (
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {meetings.map((m) => {
            const prediction = predictionByMeeting.get(m.id);
            return (
              <li key={m.id} className="relative">
                <RaceWeekCard
                  href={`/sezon/${selected}/${m.round}`}
                  round={m.round}
                  dateText={formatWeekendRange(m.startDate, m.endDate)}
                  name={m.name}
                  place={[m.circuit.locality, m.circuit.country].filter(Boolean).join(", ")}
                  stripeColor={m.winner ? teamColor(m.winner.team.colorHex) : undefined}
                  winnerText={m.winner ? `${m.winner.driver.firstName} ${m.winner.driver.lastName}` : null}
                  noteQuote={notePreview(m.latestNote)}
                  score={m.score}
                  noteCount={m.noteCount}
                  isSprint={m.isSprintWeekend}
                  isSample={m.isSample}
                />
                {prediction && (
                  <div className="pointer-events-none absolute -top-2.5 right-3">
                    <PredictionMarker score={prediction} />
                  </div>
                )}
              </li>
            );
          })}
        </ol>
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

export function SeasonCalendarSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Takvim yükleniyor">
      <div className="h-12 w-64 animate-pulse rounded bg-surface" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-64 animate-pulse rounded-lg border border-subtle bg-surface" />
        ))}
      </div>
    </div>
  );
}
