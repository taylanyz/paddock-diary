import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { Chip, Countdown, PageTabs, Podium, SampleBadge, SessionTabs, type PageTab, type SessionTab } from "@/components/ui";
import { formatDateLong, formatLapMs, formatWeekendRange, SESSION_LABELS, sessionKind, teamColor } from "@/server/queries/format";
import { getRaceWeek, getRaceWeekTitle, type RaceWeek, type RaceWeekSession } from "@/server/queries/meeting";
import { MeetingNotes, RaceRatingPanel, SessionNotes } from "@/features/diary";
import { isTrackOutline, TrackViewer } from "@/features/track-map";
import { RaceStoryPanel } from "@/features/race-story";
import { ReplayPanel } from "@/features/replay";
import { TelemetryPanel } from "@/features/telemetry";
import { GhostCarPanel } from "@/features/ghost-car";
import { SessionSummaryCard } from "@/features/session-summary";
import { ResultsTable } from "./_components/results-table";

type Params = PageProps<"/sezon/[yil]/[tur]">["params"];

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

  const race = week.sessions.find((s) => s.type === "RACE");
  const done = race ? race.results.length > 0 : (week.endDate ?? week.startDate) < new Date();

  const tabs: PageTab[] = [
    { id: "genel", label: "Genel bakış", content: <Overview week={week} done={done} /> },
    { id: "seanslar", label: "Seanslar", aliases: ["seans-"], content: <Sessions week={week} /> },
    { id: "pist", label: "Pist", content: <Track week={week} /> },
    { id: "yaris-sonrasi", label: "Puan + notlarım", tone: "paper", content: <PostRace week={week} /> },
  ];

  return (
    <article aria-labelledby="gp-baslik">
      <Hero week={week} done={done} />
      <PageTabs
        tabs={tabs}
        defaultTabId="genel"
        aria-label="Yarış haftası bölümleri"
        aside={<WeekPagerCompact week={week} />}
      />
    </article>
  );
}

/* ───────────── Hero ───────────── */

function Hero({ week, done }: { week: RaceWeek; done: boolean }) {
  const place = [week.circuit.locality, week.circuit.country].filter(Boolean).join(", ");
  const outline = isTrackOutline(week.circuit.trackOutline) ? week.circuit.trackOutline : null;
  const race = week.sessions.find((s) => s.type === "RACE");
  const facts = [
    { label: "Tarih", value: formatWeekendRange(week.startDate, week.endDate) },
    {
      label: "Uzunluk",
      value: week.circuit.lengthKm ? `${week.circuit.lengthKm.toFixed(3).replace(".", ",")} km` : "—",
    },
    { label: "Viraj", value: outline?.corners.length ? String(outline.corners.length) : "—" },
    { label: "Tur", value: race?.results[0]?.laps ?? "—" },
    { label: "İlk GP", value: week.circuit.firstGpYear ?? "—" },
  ];

  return (
    <section
      aria-label="Kapak"
      className="border-b border-subtle bg-[radial-gradient(ellipse_at_75%_40%,#1A1D24_0%,var(--bg-base)_65%)]"
    >
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-6 pb-10 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          <nav aria-label="Konum" className="font-mono text-[11px] uppercase tracking-widest text-muted">
            <Link href={`/sezon/${week.seasonYear}`} className="hover:text-primary">
              {week.seasonYear} sezonu
            </Link>
            <span aria-hidden> / </span>
            <span>Tur {String(week.round).padStart(2, "0")}</span>
          </nav>
          <div className="flex flex-wrap gap-2">
            {week.isSample && <SampleBadge />}
            {done ? (
              <Chip tone="teal" dot="var(--accent-teal)">Tamamlandı</Chip>
            ) : (
              <Chip tone="red" dot="var(--accent-red)">Sıradaki yarış</Chip>
            )}
            {week.isSprintWeekend && (
              <Chip tone="amber" dot="var(--accent-amber)">
                Sprint haftası
              </Chip>
            )}
          </div>
          <div>
            <h1 id="gp-baslik" lang="en" className="font-display text-7xl font-extrabold uppercase leading-[0.88]">
              {week.name}
            </h1>
            <p className="mt-3 text-lg text-muted">
              {week.circuit.name}
              {place && ` · ${place}`}
            </p>
          </div>

          {!done && race?.startsAt && <Countdown target={race.startsAt.toISOString()} />}

          <dl className="grid grid-cols-5 gap-px overflow-hidden rounded-xl border border-subtle bg-subtle">
            {facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse gap-1 bg-surface px-3.5 py-3">
                <dt className="font-mono text-[10px] uppercase tracking-widest text-muted">{f.label}</dt>
                <dd className="whitespace-nowrap font-display text-2xl font-bold uppercase leading-none">{f.value}</dd>
              </div>
            ))}
          </dl>

          <div className="flex items-center gap-5">
            <div className="flex items-baseline gap-1">
              <span className="font-display text-6xl font-extrabold leading-none text-amber">{week.rating?.score ?? "—"}</span>
              <span className="font-mono text-sm text-muted">/10</span>
            </div>
            <div className="text-sm">
              <p className="font-mono text-[10px] uppercase tracking-widest text-muted">Yarış puanım</p>
              {week.rating?.driverOfTheWeek ? (
                <p className="mt-1">
                  Haftanın pilotu:{" "}
                  <span className="font-medium" lang="en">
                    {week.rating.driverOfTheWeek.firstName} {week.rating.driverOfTheWeek.lastName}
                  </span>
                </p>
              ) : (
                <a href="#yaris-sonrasi" className="mt-1 inline-block text-muted underline-offset-4 hover:text-primary hover:underline">
                  Puan ver, haftanın pilotunu seç →
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="min-w-0">
          {outline ? (
            <TrackViewer outline={outline} name={week.circuit.name} variant="hero" />
          ) : (
            <div className="grid aspect-[10/6] place-items-center rounded-xl border border-dashed border-subtle text-sm text-muted">
              {week.circuit.name} için pist verisi henüz yok.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ───────────── Overview ───────────── */

function Overview({ week, done }: { week: RaceWeek; done: boolean }) {
  const race = week.sessions.find((s) => s.type === "RACE");
  const podium = race?.results.filter((r) => r.position != null && r.position <= 3) ?? [];

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="flex flex-col gap-6 lg:col-span-8">
        <Panel eyebrow={done ? "Yarış sonucu" : "Yarış"} title={done ? "Podyum" : "Henüz koşulmadı"}>
          {podium.length ? (
            <div className="grid items-end gap-8 md:grid-cols-[1.2fr_1fr]">
              <Podium
                entries={podium.map((r) => ({
                  position: r.position!,
                  firstName: r.driver.firstName,
                  lastName: r.driver.lastName,
                  headshotUrl: r.driver.headshotUrl,
                  teamName: r.team.name,
                  teamColor: teamColor(r.team.colorHex),
                  detail: r.timeText,
                }))}
              />
              <WeekFacts week={week} />
            </div>
          ) : (
            <p className="text-muted">Sonuçlar yarıştan sonra burada görünecek.</p>
          )}
        </Panel>

        <Panel eyebrow="Otomatik özet" title="Seans seans">
          <ul className="divide-y divide-subtle">
            {week.sessions.map((s) => (
              <SessionSummaryRow key={s.id} session={s} />
            ))}
          </ul>
        </Panel>
      </div>

      <aside className="flex flex-col gap-6 lg:col-span-4">
        <SessionSchedule week={week} />
        <div className="rounded-xl border border-dashed border-subtle p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">Yarış öncesi</p>
          <p className="mt-1 font-display text-2xl font-bold uppercase">Pole ve podyum tahmini</p>
          <p className="mt-2 text-sm text-muted">Tahmin ve gerçek karşılaştırması 4. aşamada eklenecek.</p>
        </div>
      </aside>
    </div>
  );
}

function Panel({ eyebrow, title, children, action }: { eyebrow: string; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="rounded-xl border border-subtle bg-surface p-6">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">{eyebrow}</p>
          <h2 className="mt-1 font-display text-3xl font-extrabold uppercase leading-none">{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function WeekFacts({ week }: { week: RaceWeek }) {
  const race = week.sessions.find((s) => s.type === "RACE");
  const quali = week.sessions.find((s) => s.type === "QUALIFYING");
  const pole = quali?.results.find((r) => r.position === 1);
  const fastest = race?.results
    .filter((r) => r.bestLapMs != null)
    .sort((a, b) => a.bestLapMs! - b.bestLapMs!)[0];
  const dnf = race?.results.filter((r) => r.position == null).length ?? 0;
  const winner = race?.results.find((r) => r.position === 1);
  const fromGrid = winner?.grid;

  const rows = [
    pole && { label: "Pole", who: `${pole.driver.lastName}`, color: pole.team.colorHex, value: formatLapMs(pole.q3Ms ?? pole.bestLapMs) },
    fastest && { label: "En hızlı tur", who: fastest.driver.lastName, color: fastest.team.colorHex, value: formatLapMs(fastest.bestLapMs) },
    winner && fromGrid != null && { label: "Kazanan", who: winner.driver.lastName, color: winner.team.colorHex, value: `${fromGrid}. sıradan` },
    { label: "Yarış dışı", who: "", color: null, value: String(dnf) },
  ].filter(Boolean) as { label: string; who: string; color: string | null; value: string }[];

  return (
    <dl className="divide-y divide-subtle rounded-lg border border-subtle bg-raised/40">
      {rows.map((r) => (
        <div key={r.label} className="flex items-center justify-between gap-3 px-4 py-3">
          <dt className="font-mono text-[11px] uppercase tracking-widest text-muted">{r.label}</dt>
          <dd className="flex items-center gap-2 text-sm">
            {r.who && (
              <>
                <span aria-hidden className="h-4 w-1 rounded-full" style={{ background: teamColor(r.color) }} />
                <span lang="en" className="uppercase">{r.who}</span>
              </>
            )}
            <span className="font-mono tabular-nums text-amber">{r.value}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function SessionSummaryRow({ session }: { session: RaceWeekSession }) {
  const label = SESSION_LABELS[session.type].long;
  const top = session.results[0];
  const kind = sessionKind(session.type);
  const value = !top
    ? null
    : kind === "race"
      ? top.timeText
      : formatLapMs(kind === "qualifying" ? top.q3Ms ?? top.bestLapMs : top.bestLapMs);
  return (
    <li className="flex items-center justify-between gap-4 py-3">
      <a href={`#seans-${session.type.toLowerCase()}`} className="min-w-36 font-display text-lg font-bold uppercase hover:text-amber">
        {label}
      </a>
      {top ? (
        <p className="flex-1 text-sm">
          <span className="text-muted">{kind === "race" ? "Kazanan" : kind === "qualifying" ? "Pole" : "En hızlı"} </span>
          <span className="font-medium" style={{ color: teamColor(top.team.colorHex) }} lang="en">
            {top.driver.firstName} {top.driver.lastName}
          </span>
        </p>
      ) : (
        <p className="flex-1 text-sm text-muted">Sonuç yok</p>
      )}
      <span className="font-mono text-sm tabular-nums text-muted">{value ?? "—"}</span>
    </li>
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
    <section className="rounded-xl border border-subtle bg-surface p-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">Program (TSİ)</p>
      <ul className="mt-3 divide-y divide-subtle">
        {week.sessions.map((s) => (
          <li key={s.id}>
            <a href={`#seans-${s.type.toLowerCase()}`} className="flex min-h-11 items-center justify-between gap-3 hover:text-amber">
              <span>{SESSION_LABELS[s.type].long}</span>
              <span className="font-mono text-sm text-muted">{s.startsAt ? timeFmt.format(s.startsAt) : "—"}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────────── Sessions ───────────── */

function Sessions({ week }: { week: RaceWeek }) {
  const tabs: SessionTab[] = week.sessions.map((s) => {
    const label = SESSION_LABELS[s.type];
    return {
      id: s.type.toLowerCase(),
      label: label.long,
      sublabel: s.startsAt ? formatDateLong(s.startsAt).split(" ").slice(0, 2).join(" ") : undefined,
      content: (
        <div className="flex flex-col gap-6">
          <div className="grid items-start gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <ResultsTable type={s.type} results={s.results} caption={`${week.name} · ${label.long} sonuçları`} />
            </div>
            <div className="flex flex-col gap-6 lg:col-span-5">
              {s.results.length > 0 && (
                <Suspense fallback={<SlotSkeleton />}>
                  <SessionSummaryCard sessionId={s.id} />
                </Suspense>
              )}
              <Suspense fallback={<SlotSkeleton />}>
                <SessionNotes sessionId={s.id} />
              </Suspense>
            </div>
          </div>
          {s.results.length > 0 && (s.type === "RACE" || s.type === "SPRINT") && (
            <Suspense fallback={<SlotSkeleton />}>
              <RaceStoryPanel sessionId={s.id} />
            </Suspense>
          )}
          {s.results.length > 0 && (s.type === "RACE" || s.type === "SPRINT") && (
            <Suspense fallback={<SlotSkeleton />}>
              <ReplayPanel sessionId={s.id} outline={week.circuit.trackOutline} />
            </Suspense>
          )}
          {s.results.length > 0 && (
            <Suspense fallback={<SlotSkeleton />}>
              <TelemetryPanel sessionId={s.id} />
            </Suspense>
          )}
          {s.results.length > 0 && (
            <Suspense fallback={<SlotSkeleton />}>
              <GhostCarPanel sessionId={s.id} outline={week.circuit.trackOutline} />
            </Suspense>
          )}
        </div>
      ),
    };
  });
  const defaultTab = week.sessions.find((s) => s.type === "RACE" && s.results.length)?.type.toLowerCase();

  return tabs.length ? (
    <SessionTabs tabs={tabs} defaultTabId={defaultTab} aria-label="Seanslar" />
  ) : (
    <p className="text-muted">Bu hafta için seans bilgisi yok.</p>
  );
}

/* ───────────── Track ───────────── */

function Track({ week }: { week: RaceWeek }) {
  const outline = isTrackOutline(week.circuit.trackOutline) ? week.circuit.trackOutline : null;
  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-red">Pist görünümü</p>
        <h2 className="mt-1 font-display text-4xl font-extrabold uppercase leading-none">{week.circuit.name}</h2>
        <p className="mt-2 text-sm text-muted">
          Çizim ve yükseklik, OpenF1 konum verisindeki tek bir temiz turdan geliyor.
        </p>
      </div>
      {outline ? (
        <TrackViewer outline={outline} name={week.circuit.name} variant="full" />
      ) : (
        <p className="rounded-xl border border-dashed border-subtle p-10 text-center text-muted">
          Bu pist için konum verisi henüz yok.
        </p>
      )}
    </div>
  );
}

/* ───────────── Post race (diary) ───────────── */

function PostRace({ week }: { week: RaceWeek }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Suspense fallback={<SlotSkeleton />}>
            <RaceRatingPanel meetingId={week.id} />
          </Suspense>
        </div>
        <div className="lg:col-span-7">
          <MeetingNotes meetingId={week.id} heading="Hafta notlarım" />
        </div>
      </div>
      <div className="rounded-xl border border-dashed border-subtle p-5 text-muted">
        <p className="font-display text-xl font-bold uppercase text-primary">Tahmin ve gerçek</p>
        <p className="mt-1 text-sm">Yarış öncesi tahminlerin sonuçla yan yana burada görünecek (4. aşama).</p>
      </div>
      <WeekPager week={week} />
    </div>
  );
}

/* ───────────── Pager ───────────── */

function WeekPagerCompact({ week }: { week: RaceWeek }) {
  const a = "flex size-11 items-center justify-center rounded-md border border-subtle text-muted hover:border-muted hover:text-primary";
  return (
    <nav aria-label="Önceki ve sonraki yarış haftası" className="hidden shrink-0 items-center gap-2 md:flex">
      {week.prev && (
        <Link href={`/sezon/${week.seasonYear}/${week.prev.round}`} className={a} aria-label={`Önceki: ${week.prev.name}`} title={week.prev.name}>
          ←
        </Link>
      )}
      <span className="font-mono text-[11px] uppercase tracking-widest text-muted">
        Tur {String(week.round).padStart(2, "0")}
      </span>
      {week.next && (
        <Link href={`/sezon/${week.seasonYear}/${week.next.round}`} className={a} aria-label={`Sonraki: ${week.next.name}`} title={week.next.name}>
          →
        </Link>
      )}
    </nav>
  );
}

function WeekPager({ week }: { week: RaceWeek }) {
  const link = "flex min-h-11 flex-col rounded-lg border border-subtle px-4 py-3 hover:border-muted";
  return (
    <nav aria-label="Diğer yarış haftaları" className="mt-4 grid gap-3 sm:grid-cols-2">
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
    <div className="mx-auto max-w-7xl space-y-6 px-6 pt-8" aria-busy="true" aria-label="Yarış haftası yükleniyor">
      <div className="h-16 w-2/3 animate-pulse rounded bg-surface" />
      <div className="h-72 animate-pulse rounded-lg bg-surface" />
      <div className="h-96 animate-pulse rounded-lg bg-surface" />
    </div>
  );
}

function SlotSkeleton() {
  return <div className="h-full min-h-40 animate-pulse rounded-lg bg-surface" aria-busy="true" />;
}
