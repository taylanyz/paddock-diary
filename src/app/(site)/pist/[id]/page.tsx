import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { isTrackOutline, TrackViewer } from "@/features/track-map";
import { HeatmapPanel } from "@/features/track-heatmap";
import {
  CircuitHeader,
  CircuitSection,
  getCircuitHistory,
  getCircuitName,
  getCircuitNotes,
  getCircuitOverview,
  getDetailedIncidents,
  getHeatmapSessionIds,
  getPeopleLookup,
  Incidents,
  MyNotes,
  pickWeek,
  PolesPodiums,
  Records,
  SectionNav,
  weekHref,
  YearsStrip,
  type CircuitHistory,
  type NavItem,
} from "@/features/circuit";
import { formatDateLong } from "@/server/queries/format";

type Params = PageProps<"/pist/[id]">["params"];

export async function generateMetadata({ params }: PageProps<"/pist/[id]">): Promise<Metadata> {
  "use cache";
  cacheLife("hours");
  const { id } = await params;
  const name = await getCircuitName(id);
  return { title: name ? `${name} · Padok Günlüğü` : "Pist · Padok Günlüğü" };
}

export default function CircuitPage({ params }: PageProps<"/pist/[id]">) {
  return (
    <Suspense fallback={<CircuitSkeleton />}>
      <CircuitContent params={params} />
    </Suspense>
  );
}

const NAV: NavItem[] = [
  { id: "pist", label: "Pist" },
  { id: "gecmis", label: "Geçmiş" },
  { id: "pole", label: "Pole" },
  { id: "podyum", label: "Podyum" },
  { id: "rekorlar", label: "Rekorlar" },
  { id: "olaylar", label: "Olaylar" },
  // "Hikayeler" (§4.3 item 8, Wikipedia race stories) is not built yet.
  { id: "notlarim", label: "Notlarım" },
];

async function CircuitContent({ params }: { params: Params }) {
  const { id } = await params;
  await connection();
  const overview = await getCircuitOverview(id);
  if (!overview) notFound();

  const now = new Date();
  const week = pickWeek(overview.meetings, now);
  const doneYears = [...new Set(overview.meetings.filter((m) => m.raceDone).map((m) => m.seasonYear))];
  const latestDone = doneYears.length ? Math.max(...doneYears) : null;

  const [history, detailed, notes] = await Promise.all([
    getCircuitHistory(id, latestDone, doneYears).catch((err: unknown) => {
      console.error(`circuit page: history ${id}`, err);
      return null;
    }),
    getDetailedIncidents(id),
    getCircuitNotes(id),
  ]);

  const lookup = history ? await lookupFor(history) : { headshots: {}, teamColors: {} };
  const incidents = [...detailed, ...(history?.retirements ?? [])].sort((a, b) => b.year - a.year || b.round - a.round);
  const outline = isTrackOutline(overview.trackOutline) ? overview.trackOutline : null;
  const noteTarget = week.thisWeek ?? week.last ?? week.next;

  const weekLink = week.thisWeek
    ? { href: weekHref(week.thisWeek), label: "Bu haftanın yarış sayfasına git" }
    : week.last
      ? {
          href: weekHref(week.last),
          label: `Son yarış: ${formatDateLong(week.last.raceStartsAt ?? week.last.endDate ?? week.last.startDate)}`,
        }
      : null;

  return (
    <article aria-labelledby="pist-baslik">
      <CircuitHeader
        circuit={overview}
        week={week}
        racesHeld={history?.races ?? null}
        firstYear={history?.heldYears[0] ?? null}
        now={now}
      />
      <SectionNav items={NAV} weekLink={weekLink} />

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-16 px-6 pt-10">
        <CircuitSection id="pist" eyebrow="Pist görünümü" title="Kuşbakışı ve 3D">
          {outline ? (
            <TrackViewer outline={outline} name={overview.name} variant="full" />
          ) : (
            <p className="rounded-xl border border-dashed border-subtle p-10 text-center text-muted">
              Bu pist için konum verisi henüz yok.
            </p>
          )}
          {outline && (
            <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-surface" aria-hidden />}>
              <CircuitHeatmap circuitId={overview.id} outline={overview.trackOutline} />
            </Suspense>
          )}
        </CircuitSection>

        <CircuitSection id="gecmis" eyebrow="Takvimdeki geçmişi" title="Geçmiş">
          {history ? <YearsStrip strip={history.strip} races={history.races} /> : <HistoryUnavailable />}
        </CircuitSection>

        {history ? (
          <PolesPodiums
            poles={history.poles}
            podiums={history.podiums}
            poleLeader={history.poleLeaders[0] ?? null}
            winLeader={history.winLeaders[0] ?? null}
            teamWinLeader={history.teamWinLeaders[0] ?? null}
            lookup={lookup}
          />
        ) : (
          <>
            <CircuitSection id="pole" eyebrow="Sıralama" title="Pole sahipleri">
              <HistoryUnavailable />
            </CircuitSection>
            <CircuitSection id="podyum" eyebrow="Yarış" title="Podyumlar">
              <HistoryUnavailable />
            </CircuitSection>
          </>
        )}

        <CircuitSection id="rekorlar" eyebrow="İstatistik" title="Rekorlar">
          {history ? <Records records={history.records} races={history.races} /> : <HistoryUnavailable />}
        </CircuitSection>

        <CircuitSection id="olaylar" eyebrow="Yaşanmış olaylar" title="Olaylar">
          <Incidents years={incidents} />
        </CircuitSection>

        <CircuitSection id="notlarim" eyebrow="Günlük" title="Benim notlarım" tone="paper">
          <MyNotes weeks={notes} addHref={noteTarget ? `${weekHref(noteTarget)}#yaris-sonrasi` : null} />
        </CircuitSection>
      </div>
    </article>
  );
}

async function lookupFor(history: CircuitHistory) {
  const rows = [...history.poles, ...history.podiums.flatMap((p) => p.places.filter((r) => r != null))];
  return getPeopleLookup([...new Set(rows.map((r) => r.driver.id))], [...new Set(rows.map((r) => r.team.id))]);
}

function HistoryUnavailable() {
  return (
    <p className="rounded-xl border border-dashed border-subtle p-6 text-muted">
      Pist geçmişi şu an alınamadı (Jolpica). Sayfayı biraz sonra yenile.
    </p>
  );
}

function CircuitSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-6 pt-8" aria-busy="true" aria-label="Pist sayfası yükleniyor">
      <div className="h-16 w-2/3 animate-pulse rounded bg-surface" />
      <div className="h-80 animate-pulse rounded-lg bg-surface" />
      <div className="h-96 animate-pulse rounded-lg bg-surface" />
    </div>
  );
}

/** Heat map of the latest race week here that has results. */
async function CircuitHeatmap({ circuitId, outline }: { circuitId: string; outline: unknown }) {
  const sessionIds = await getHeatmapSessionIds(circuitId);
  if (!sessionIds.length) return null;
  return <HeatmapPanel sessionIds={sessionIds} outline={outline} />;
}
