import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ButtonLink, DataPanel, SectionHeading } from "@/components/ui";
import { SeasonAccuracyStrip } from "@/features/predictions";
import { formatPoints, MAX_WEEKEND_SCORE } from "@/features/predictions/lib/scoring";
import { StatCard, WeekGroups } from "@/features/search/components/WeekGroups";
import { parseSearchParams, searchNotes } from "@/features/search/queries";
import { getDiaryOverview } from "@/server/queries/diary-overview";
import { formatWeekendRange } from "@/server/queries/format";

export const metadata: Metadata = { title: "Günlüğüm · Padok Günlüğü" };

/** Everything the user wrote: ratings, drivers of the week, predictions and notes. */
export default function DiaryPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 pt-10">
      <SectionHeading
        as="h1"
        eyebrow="Notlar, puanlar, tahminler"
        title="Günlüğüm"
        aside={
          <ButtonLink href="/arama" variant="secondary">
            Notlarda filtreyle ara
          </ButtonLink>
        }
      />
      <Suspense fallback={<div aria-busy className="h-96 animate-pulse rounded-xl bg-surface" />}>
        <Diary />
      </Suspense>
    </div>
  );
}

const th = "px-3 py-2 text-left font-mono text-[11px] font-medium uppercase tracking-widest text-muted";
const td = "px-3 py-1";

async function Diary() {
  await connection();
  const [data, notes] = await Promise.all([getDiaryOverview(), searchNotes(parseSearchParams({}))]);

  return (
    <>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Not" value={data.noteCount} tone="teal" />
        <StatCard label="Puanladığım yarış" value={data.ratedCount} />
        <StatCard
          label="Ortalama puanım"
          value={data.averageScore == null ? "—" : data.averageScore.toFixed(1).replace(".", ",")}
          note="10 üzerinden"
        />
        <StatCard label="Tahmin girdiğim hafta" value={data.predictedCount} tone="teal" />
      </dl>

      {data.seasons.length === 0 && (
        <p className="rounded-xl border border-dashed border-subtle p-10 text-center text-muted">
          Günlüğün henüz boş. <Link href="/sezon" className="text-primary underline underline-offset-4">Bir yarış haftası aç</Link>,
          puan ver ya da not yaz.
        </p>
      )}

      {data.seasons.map((s) => (
        <DataPanel key={s.year} id={`gunluk-${s.year}`} eyebrow={`${s.weeks.length} yarış haftası`} title={`${s.year} sezonum`}>
          <div className="flex flex-col gap-5">
            <SeasonAccuracyStrip data={s.predictions} />
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <caption className="sr-only">{s.year} sezonunda puanladığım, tahmin girdiğim ya da not yazdığım haftalar</caption>
                <thead>
                  <tr className="border-b border-subtle">
                    <th scope="col" className={th}>Tur</th>
                    <th scope="col" className={th}>Yarış haftası</th>
                    <th scope="col" className={th}>Tarih</th>
                    <th scope="col" className={th}>Haftanın pilotu</th>
                    <th scope="col" className={`${th} text-right`}>Tahmin</th>
                    <th scope="col" className={`${th} text-right`}>Not</th>
                    <th scope="col" className={`${th} text-right`}>Puanım</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-subtle">
                  {s.weeks.map((w) => (
                    <tr key={w.id} className="hover:bg-raised">
                      <td className={`${td} font-mono tabular-nums text-muted`}>{w.round}</td>
                      <th scope="row" className={`${td} text-left font-medium`}>
                        <Link
                          href={`/sezon/${s.year}/${w.round}`}
                          lang="en"
                          className="flex min-h-11 items-center underline-offset-4 hover:underline"
                        >
                          {w.name}
                        </Link>
                      </th>
                      <td className={`${td} text-muted`}>{formatWeekendRange(w.startDate, w.endDate)}</td>
                      <td className={td}>
                        {w.rating?.driverOfTheWeek ? (
                          <Link
                            href={`/pilot/${encodeURIComponent(w.rating.driverOfTheWeek.id)}`}
                            lang="en"
                            className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                          >
                            {w.rating.driverOfTheWeek.firstName} {w.rating.driverOfTheWeek.lastName}
                          </Link>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td className={`${td} text-right font-mono tabular-nums`}>
                        {!w.prediction ? (
                          <span className="text-muted">—</span>
                        ) : w.prediction.decided ? (
                          `${formatPoints(w.prediction.score)}/${MAX_WEEKEND_SCORE}`
                        ) : (
                          <span className="text-muted">bekliyor</span>
                        )}
                      </td>
                      <td className={`${td} text-right font-mono tabular-nums`}>{w.noteCount || <span className="text-muted">—</span>}</td>
                      <td className={`${td} text-right font-mono font-bold tabular-nums text-amber`}>
                        {w.rating ? `${w.rating.score}/10` : <span className="font-normal text-muted">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </DataPanel>
      ))}

      <WeekGroups heading="Bütün notlarım" notes={notes} empty="Henüz not yazmamışsın." />
    </>
  );
}
