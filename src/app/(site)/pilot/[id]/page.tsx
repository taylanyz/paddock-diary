import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { buttonClass, DriverAvatar } from "@/components/ui";
import { StatCard, WeekGroups } from "@/features/search/components/WeekGroups";
import { getDriverName, getDriverPage } from "@/features/search/queries";
import { DriverPace } from "@/features/pace/components/DriverPace";
import { DriverPits } from "@/features/pit-stops/components/DriverPits";
import { DriverRadioArchive } from "@/features/team-radio/components/DriverRadioArchive";
import { teamColor } from "@/server/queries/format";
import { DriverSeason, getSeasonData, latestSeasonYear } from "@/features/season-stats";

type Params = PageProps<"/pilot/[id]">["params"];

export async function generateMetadata({ params }: PageProps<"/pilot/[id]">): Promise<Metadata> {
  "use cache";
  cacheLife("hours");
  const { id } = await params;
  const name = await getDriverName(decodeURIComponent(id));
  return { title: `${name ?? "Pilot"} · Padok Günlüğü` };
}

export default function DriverPage({ params }: PageProps<"/pilot/[id]">) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 pt-10">
      <Suspense fallback={<div aria-busy className="h-64 animate-pulse rounded-2xl bg-surface" />}>
        <DriverContent params={params} />
      </Suspense>
    </div>
  );
}

async function DriverContent({ params }: { params: Params }) {
  await connection();
  const { id } = await params;
  const [data, year] = await Promise.all([getDriverPage(decodeURIComponent(id)), latestSeasonYear()]);
  if (!data) notFound();
  const season = year ? await getSeasonData(year) : null;
  const { driver, team, notes, driverOfTheWeek } = data;
  const color = teamColor(team?.colorHex);
  const weeks = new Set(notes.map((n) => n.meetingId)).size;
  const radioCount = notes.filter((n) => n.hasRadio).length;

  return (
    <>
      <header className="relative flex flex-wrap items-center gap-6 overflow-hidden rounded-2xl border border-subtle bg-surface p-6 pl-8">
        <span aria-hidden className="absolute inset-y-0 left-0 w-2" style={{ background: color }} />
        <DriverAvatar
          firstName={driver.firstName}
          lastName={driver.lastName}
          headshotUrl={driver.headshotUrl}
          teamColor={color}
          size={96}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">Pilot</p>
          <h1 lang="en" className="font-display text-5xl font-extrabold uppercase leading-none sm:text-6xl">
            {driver.firstName} {driver.lastName}
          </h1>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-sm uppercase tracking-widest text-muted">
            {driver.code && <span>{driver.code}</span>}
            {driver.permanentNo != null && <span>#{driver.permanentNo}</span>}
            {team && (
              <span className="inline-flex items-center gap-2 normal-case tracking-normal text-primary">
                <span aria-hidden className="h-4 w-1.5 rounded-full" style={{ background: color }} />
                {team.name}
                <span className="sr-only">(son yarıştığı takım)</span>
              </span>
            )}
            {driver.nationality && <span className="normal-case tracking-normal">{driver.nationality}</span>}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {team && (
            <Link href={`/takim/${encodeURIComponent(team.id)}`} className={buttonClass("secondary")}>
              Takım sayfası
            </Link>
          )}
          <Link href={`/arama?pilot=${encodeURIComponent(driver.id)}`} className={buttonClass("secondary")}>
            Notlarında ara
          </Link>
        </div>
      </header>

      {season && <DriverSeason data={season} driverId={driver.id} />}

      {year && season && (
        <Suspense fallback={<div aria-busy aria-label="Tempo karşılaştırması yükleniyor" className="h-96 animate-pulse rounded-xl bg-surface" />}>
          <DriverPace driverId={driver.id} data={season} />
        </Suspense>
      )}

      {season && (
        <Suspense fallback={<div aria-busy aria-label="Pit ve lastik özeti yükleniyor" className="h-96 animate-pulse rounded-xl bg-surface" />}>
          <DriverPits driverId={driver.id} data={season} />
        </Suspense>
      )}

      {year && (
        <Suspense fallback={<div aria-busy aria-label="Telsiz arşivi yükleniyor" className="h-64 animate-pulse rounded-xl bg-surface" />}>
          <DriverRadioArchive driverId={driver.id} year={year} />
        </Suspense>
      )}

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Not" value={notes.length} note="onu etiketlediğin notlar" />
        <StatCard label="Yarış haftası" value={weeks} note="hakkında yazdığın haftalar" tone="teal" />
        <StatCard
          label="Haftanın pilotu"
          value={driverOfTheWeek.length}
          note={
            driverOfTheWeek.length
              ? `Son: ${driverOfTheWeek[0].name} ${driverOfTheWeek[0].seasonYear}`
              : "henüz seçmedin"
          }
          tone="red"
        />
        <StatCard label="Telsiz kaydı" value={radioCount} note="telsiz kaydı iliştirilmiş not" tone="teal" />
      </dl>

      <WeekGroups
        heading={`${driver.lastName} hakkında yazdığım her şey`}
        notes={notes}
        empty={`${driver.lastName} hakkında henüz not yok. Bir notta adını yazdığında otomatik etiketlenir.`}
      />
    </>
  );
}
