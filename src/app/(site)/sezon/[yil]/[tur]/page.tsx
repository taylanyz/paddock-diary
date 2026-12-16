import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Chip, SampleBadge, SessionTabs, type SessionTab } from "@/components/ui";
import { formatDateLong, formatLapMs, formatWeekendRange, SESSION_LABELS, teamColor } from "@/server/queries/format";
import { getRaceWeek, getRaceWeekTitle, type RaceWeek } from "@/server/queries/meeting";
import { MeetingNotes, RaceRatingPanel, SessionNotes } from "@/features/diary";
import { TrackMap } from "@/features/track-map";
import { RaceStoryPanel } from "@/features/race-story";
import { TelemetryPanel } from "@/features/telemetry";
import { ResultsTable } from "./_components/results-table";

type Params = PageProps<"/sezon/[yil]/[tur]">["params"];

const SECTIONS = [
  { id: "kapak", label: "Kapak" },
  { id: "yaris-oncesi", label: "Yarış öncesi" },
  { id: "seanslar", label: "Seanslar" },
  { id: "yaris-sonrasi", label: "Yarış sonrası" },
];

export async function generateMetadata({ params }: PageProps<"/sezon/[yil]/[tur]">): Promise<Metadata> {
  "use cache";
  cacheLife("hours");
  const { yil, tur } = await params;
  const title = await getRaceWeekTitle(Number(yil), Number(tur));
  return { title: title ? `${title} · Padok Günlüğü` : "Yarış haftası · Padok Günlüğü" };
}

export default function RaceWeekPage({ params }: PageProps<"/sezon/[yil]/[tur]">) {
  return (
    <Suspense fallback={<RaceWeekSkeleton />}>
      <RaceWeekContent params={params} />
    </Suspense>
  );
}

async function RaceWeekContent({ params }: { params: Params }) {
  const { yil, tur } = await params;
  const year = Number(yil);
  const round = Number(tur);
  if (!Number.isInteger(year) || !Number.isInteger(round)) notFound();

  await connection();
  const week = await getRaceWeek(year, round);
  if (!week) notFound();

  return (
    <article aria-labelledby="gp-baslik">
      <Cover week={week} />
      <SectionNav />
      <div className="mt-10 space-y-16">
        <PreRace week={week} />
        <Sessions week={week} />
        <PostRace week={week} />
      </div>
      <WeekPager week={week} />
    </article>
  );
}

function Cover({ week }: { week: RaceWeek }) {
  const place = [week.circuit.locality, week.circuit.country].filter(Boolean).join(", ");
  const facts = [
    { label: "Tarih", value: formatWeekendRange(week.startDate, week.endDate) },
    { label: "Uzunluk", value: week.circuit.lengthKm ? `${week.circuit.lengthKm.toFixed(3).replace(".", ",")} km` : "—" },
    { label: "İlk GP", value: week.circuit.firstGpYear ?? "—" },
    { label: "Hava", value: "—" },
  ];

  return (
    <section id="kapak" aria-label="Kapak" className="scroll-mt-28 pt-8">
      <nav aria-label="Konum" className="font-mono text-[11px] uppercase tracking-widest text-muted">
        <Link href={`/sezon/${week.seasonYear}`} className="hover:text-primary">
          {week.seasonYear} sezonu
        </Link>
        <span aria-hidden> / </span>
        <span>Tur {String(week.round).padStart(2, "0")}</span>
      </nav>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col">
          <div className="flex flex-wrap gap-2">
            {week.isSample && <SampleBadge />}
            {week.isSprintWeekend && (
              <Chip tone="amber" dot="var(--accent-amber)">
                Sprint haftası
              </Chip>
            )}
          </div>
          <h1 id="gp-baslik" lang="en" className="mt-4 font-display text-6xl font-extrabold uppercase leading-[0.88] sm:text-7xl">
            {week.name}
          </h1>
          <p className="mt-3 text-lg text-muted">
            {week.circuit.name}
            {place && ` · ${place}`}
          </p>

          <dl className="mt-auto grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-subtle bg-subtle pt-0 sm:grid-cols-4 lg:mt-8">
            {facts.map((f) => (
              <div key={f.label} className="bg-surface px-4 py-3">
                <dt className="font-mono text-[10px] uppercase tracking-widest text-muted">{f.label}</dt>
                <dd className="mt-1 font-display text-2xl font-bold uppercase">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_auto] lg:grid-cols-1 xl:grid-cols-[1fr_auto]">
          <Suspense fallback={<SlotSkeleton />}>
            <TrackMap circuitId={week.circuitId} className="h-full" />
          </Suspense>
          <div className="flex flex-col justify-center rounded-lg border border-subtle bg-surface px-6 py-4 text-center">
            <p className="font-mono text-[10px] uppercase tracking-widest text-muted">Yarış puanı</p>
            <p className="mt-1 font-display text-6xl font-extrabold leading-none text-amber">
              {week.rating?.score ?? "—"}
              <span className="font-mono text-sm text-muted">/10</span>
            </p>
            {week.rating?.driverOfTheWeek && (
              <p className="mt-2 text-xs text-muted">
                Haftanın pilotu:{" "}
                <span className="text-primary">
                  {week.rating.driverOfTheWeek.firstName} {week.rating.driverOfTheWeek.lastName}
                </span>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function SectionNav() {
  return (
    <nav
      aria-label="Bölümler"
      className="sticky top-14 z-20 -mx-4 mt-8 border-y border-subtle bg-bg/90 px-4 backdrop-blur sm:-mx-6 sm:px-6"
    >
      <ul className="flex gap-1 overflow-x-auto font-mono text-[11px] uppercase tracking-widest">
        {SECTIONS.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`} className="flex min-h-11 items-center whitespace-nowrap px-3 text-muted hover:text-primary">
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function SectionTitle({ id, eyebrow, title }: { id: string; eyebrow: string; title: string }) {
  return (
    <div className="mb-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">{eyebrow}</p>
      <h2 id={id} className="mt-1 font-display text-4xl font-extrabold uppercase leading-none">
        {title}
      </h2>
    </div>
  );
}

function PreRace({ week }: { week: RaceWeek }) {
  return (
    <section id="yaris-oncesi" aria-labelledby="yaris-oncesi-baslik" className="scroll-mt-28">
      <SectionTitle id="yaris-oncesi-baslik" eyebrow="Tahminler" title="Yarış öncesi" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-dashed border-subtle p-5 text-muted">
          <p className="font-display text-xl font-bold uppercase text-primary">Pole ve podyum tahmini</p>
          <p className="mt-1 text-sm">Tahmin ve gerçek karşılaştırması 4. aşamada eklenecek.</p>
        </div>
        <SessionSchedule week={week} />
      </div>
    </section>
  );
}

const timeFmt = new Intl.DateTimeFormat("tr-TR", {
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Istanbul",
});

function SessionSchedule({ week }: { week: RaceWeek }) {
  return (
    <div className="rounded-lg border border-subtle bg-surface p-5">
      <p className="font-mono text-[10px] uppercase tracking-widest text-muted">Program (TSİ)</p>
      <ul className="mt-3 divide-y divide-subtle">
        {week.sessions.map((s) => (
          <li key={s.id} className="flex items-center justify-between py-2">
            <a href={`#seans-${s.type.toLowerCase()}`} className="hover:text-amber">
              {SESSION_LABELS[s.type].long}
            </a>
            <span className="font-mono text-sm text-muted">{s.startsAt ? timeFmt.format(s.startsAt) : "—"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SessionSummary({ session }: { session: RaceWeek["sessions"][number] }) {
  const top = session.results[0];
  if (!top) return null;
  const label = SESSION_LABELS[session.type].long;
  const isRace = session.type === "RACE" || session.type === "SPRINT";
  const isQuali = session.type === "QUALIFYING" || session.type === "SPRINT_QUALIFYING";
  const value = isRace ? top.timeText : formatLapMs(isQuali ? top.q3Ms ?? top.bestLapMs : top.bestLapMs);
  return (
    <div className="rounded-lg border border-subtle bg-surface p-5">
      <p className="font-mono text-[10px] uppercase tracking-widest text-muted">Otomatik özet</p>
      <p className="mt-2 text-sm leading-relaxed">
        {label}: {isRace ? "Kazanan" : isQuali ? "Pole" : "En hızlı"}{" "}
        <span className="font-medium" style={{ color: teamColor(top.team.colorHex) }}>
          {top.driver.firstName} {top.driver.lastName}
        </span>{" "}
        <span className="font-mono">{value}</span>.
      </p>
    </div>
  );
}

function Sessions({ week }: { week: RaceWeek }) {
  const tabs: SessionTab[] = week.sessions.map((s) => {
    const label = SESSION_LABELS[s.type];
    return {
      id: s.type.toLowerCase(),
      label: label.long,
      sublabel: s.startsAt ? formatDateLong(s.startsAt).split(" ").slice(0, 2).join(" ") : undefined,
      content: (
        <div className="space-y-6">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <div className="space-y-4">
              <SessionSummary session={s} />
              <ResultsTable type={s.type} results={s.results} caption={`${week.name} · ${label.long} sonuçları`} />
            </div>
            <Suspense fallback={<SlotSkeleton />}>
              <SessionNotes sessionId={s.id} />
            </Suspense>
          </div>
          {s.results.length > 0 && (s.type === "RACE" || s.type === "SPRINT") && (
            <Suspense fallback={<SlotSkeleton />}>
              <RaceStoryPanel sessionId={s.id} />
            </Suspense>
          )}
          {s.results.length > 0 && (
            <Suspense fallback={<SlotSkeleton />}>
              <TelemetryPanel sessionId={s.id} />
            </Suspense>
          )}
        </div>
      ),
    };
  });
  const defaultTab = week.sessions.find((s) => s.type === "RACE" && s.results.length)?.type.toLowerCase();

  return (
    <section id="seanslar" aria-labelledby="seanslar-baslik" className="scroll-mt-28">
      <SectionTitle id="seanslar-baslik" eyebrow="Sonuçlar + notlar + telemetri" title="Seanslar" />
      {tabs.length ? (
        <SessionTabs tabs={tabs} defaultTabId={defaultTab} aria-label="Seanslar" />
      ) : (
        <p className="text-muted">Bu hafta için seans bilgisi yok.</p>
      )}
    </section>
  );
}

function PostRace({ week }: { week: RaceWeek }) {
  return (
    <section id="yaris-sonrasi" aria-labelledby="yaris-sonrasi-baslik" className="scroll-mt-28">
      <SectionTitle id="yaris-sonrasi-baslik" eyebrow="Puan + haftanın pilotu" title="Yarış sonrası" />
      <div className="grid gap-4 md:grid-cols-2">
        <Suspense fallback={<SlotSkeleton />}>
          <RaceRatingPanel meetingId={week.id} />
        </Suspense>
        <MeetingNotes meetingId={week.id} heading="Yarış sonrası notlarım" />
        <div className="rounded-lg border border-dashed border-subtle p-5 text-muted md:col-span-2">
          <p className="font-display text-xl font-bold uppercase text-primary">Tahmin ve gerçek</p>
          <p className="mt-1 text-sm">Yarış öncesi tahminlerin sonuçla yan yana burada görünecek (4. aşama).</p>
        </div>
      </div>
    </section>
  );
}

function WeekPager({ week }: { week: RaceWeek }) {
  const link = "flex min-h-11 flex-col rounded-lg border border-subtle px-4 py-3 hover:border-muted";
  return (
    <nav aria-label="Diğer yarış haftaları" className="mt-16 grid gap-3 sm:grid-cols-2">
      {week.prev ? (
        <Link href={`/sezon/${week.seasonYear}/${week.prev.round}`} className={link}>
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted">← Önceki</span>
          <span lang="en" className="font-display text-xl font-bold uppercase">{week.prev.name}</span>
        </Link>
      ) : (
        <span />
      )}
      {week.next && (
        <Link href={`/sezon/${week.seasonYear}/${week.next.round}`} className={`${link} text-right`}>
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted">Sonraki →</span>
          <span lang="en" className="font-display text-xl font-bold uppercase">{week.next.name}</span>
        </Link>
      )}
    </nav>
  );
}

function RaceWeekSkeleton() {
  return (
    <div className="space-y-6 pt-8" aria-busy="true" aria-label="Yarış haftası yükleniyor">
      <div className="h-16 w-2/3 animate-pulse rounded bg-surface" />
      <div className="h-56 animate-pulse rounded-lg bg-surface" />
      <div className="h-96 animate-pulse rounded-lg bg-surface" />
    </div>
  );
}

/** Fallback for the diary / track-map slots, which read the DB themselves. */
function SlotSkeleton() {
  return <div className="h-full min-h-40 animate-pulse rounded-lg bg-surface" aria-busy="true" />;
}
