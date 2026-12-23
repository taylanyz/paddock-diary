import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { buttonClass } from "@/components/ui";
import { TeamPits } from "@/features/pit-stops/components/TeamPits";
import { StatCard, WeekGroups } from "@/features/search/components/WeekGroups";
import { getTeamName, getTeamPage } from "@/features/search/queries";
import { teamColor } from "@/server/queries/format";
import { getSeasonData, latestSeasonYear, TeamSeason } from "@/features/season-stats";

type Params = PageProps<"/takim/[id]">["params"];

export async function generateMetadata({ params }: PageProps<"/takim/[id]">): Promise<Metadata> {
  "use cache";
  cacheLife("hours");
  const { id } = await params;
  const name = await getTeamName(decodeURIComponent(id));
  return { title: `${name ?? "Takım"} · Padok Günlüğü` };
}

export default function TeamPage({ params }: PageProps<"/takim/[id]">) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 pt-10">
      <Suspense fallback={<div aria-busy className="h-64 animate-pulse rounded-2xl bg-surface" />}>
        <TeamContent params={params} />
      </Suspense>
    </div>
  );
}

async function TeamContent({ params }: { params: Params }) {
  await connection();
  const { id } = await params;
  const [data, year] = await Promise.all([getTeamPage(decodeURIComponent(id)), latestSeasonYear()]);
  if (!data) notFound();
  const season = year ? await getSeasonData(year) : null;
  const { team, drivers, notes, driverOfTheWeekCount } = data;
  const color = teamColor(team.colorHex);
  const weeks = new Set(notes.map((n) => n.meetingId)).size;

  return (
    <>
      {/* Team colour strip + name only; no team logos (CLAUDE.md §0). */}
      <header className="relative flex flex-wrap items-center gap-6 overflow-hidden rounded-2xl border border-subtle bg-surface p-6 pl-8">
        <span aria-hidden className="absolute inset-y-0 left-0 w-2" style={{ background: color }} />
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">Takım</p>
          <h1 lang="en" className="font-display text-5xl font-extrabold uppercase leading-none sm:text-6xl">
            {team.name}
          </h1>
          {drivers.length > 0 && (
            <ul aria-label="Takımda yarışan pilotlar" className="flex flex-wrap gap-2">
              {drivers.map((d) => (
                <li key={d.id}>
                  <Link
                    href={`/pilot/${encodeURIComponent(d.id)}`}
                    lang="en"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-subtle px-3 text-sm text-primary hover:border-muted hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
                  >
                    <span aria-hidden className="h-4 w-1.5 rounded-full" style={{ background: color }} />
                    {d.firstName} {d.lastName}
                    {d.code && <span className="font-mono text-[11px] tracking-widest text-muted">{d.code}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <Link href={`/arama?takim=${encodeURIComponent(team.id)}`} className={buttonClass("secondary")}>
          Notlarında ara
        </Link>
      </header>

      {season && <TeamSeason data={season} teamId={team.id} />}

      {season && (
        <Suspense fallback={<div aria-busy aria-label="Pit stop özeti yükleniyor" className="h-96 animate-pulse rounded-xl bg-surface" />}>
          <TeamPits teamId={team.id} data={season} />
        </Suspense>
      )}

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Not" value={notes.length} note="takımın pilotlarını etiketlediğin notlar" />
        <StatCard label="Yarış haftası" value={weeks} note="hakkında yazdığın haftalar" tone="teal" />
        <StatCard
          label="Haftanın pilotu"
          value={driverOfTheWeekCount}
          note="bu takımla yarışırken seçtiğin"
          tone="red"
        />
      </dl>

      <WeekGroups
        heading={`${team.name} hakkında yazdıklarım`}
        notes={notes}
        empty="Bu takımın pilotlarını etiketlediğin bir not henüz yok."
      />
    </>
  );
}
