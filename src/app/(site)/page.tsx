import Link from "next/link";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { Chip, Countdown, DriverAvatar, Podium } from "@/components/ui";
import { isTrackOutline, TrackViewer } from "@/features/track-map";
import { SearchTrigger } from "@/features/search/components/QuickSearch";
import { isRaceWeek } from "@/lib/race-week";
import { getHomeData, type HomeData } from "@/server/queries/home";
import { getSeasonOpener, type SeasonOpener } from "@/server/queries/next-season";
import { formatWeekendRange, notePreview, SESSION_LABELS, teamColor } from "@/server/queries/format";
import type { RaceWeek } from "@/server/queries/meeting";

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <Home />
    </Suspense>
  );
}

async function Home() {
  await connection();
  const data = await getHomeData();
  if (!data) {
    return (
      <div className="mx-auto max-w-7xl px-6 pt-16">
        <div className="rounded-xl border border-dashed border-subtle p-10 text-center">
          <p className="font-display text-3xl font-bold uppercase">Henüz sezon verisi yok</p>
          <p className="mt-2 text-sm text-muted">
            Başlamak için: <code className="font-mono text-primary">npm run import -- 2026</code>
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Hero data={data} />
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 pt-10">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">{data.lastWeek && <LastRace week={data.lastWeek} />}</div>
          <div className="lg:col-span-5">
            <Standings standings={data.standings} />
          </div>
        </div>
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <RecentNotes notes={data.recentNotes} year={data.year} />
          </div>
          <div className="lg:col-span-5">
            <MySeason data={data} />
          </div>
        </div>
        <SeasonStrip data={data} />
      </div>
    </>
  );
}

/* ───────────── Hero: next race (or season over) ───────────── */

const timeFmt = new Intl.DateTimeFormat("tr-TR", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Istanbul",
});

function Hero({ data }: { data: HomeData }) {
  const next = data.nextWeek;
  const week = next ?? data.lastWeek;
  const outline = week && isTrackOutline(week.circuit.trackOutline) ? week.circuit.trackOutline : null;
  const race = next?.sessions.find((s) => s.type === "RACE");

  return (
    <section
      aria-labelledby="hero-baslik"
      className="border-b border-subtle bg-[radial-gradient(ellipse_at_75%_40%,#1A1D24_0%,var(--bg-base)_65%)]"
    >
      <div className="mx-auto w-full max-w-7xl px-6 pt-6">
        <SearchTrigger wide />
      </div>
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-6 pb-12 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          {next ? (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <Chip tone="red" dot="var(--accent-red)">
                  {isRaceWeek(next.startDate, next.endDate, new Date()) ? "Bu hafta" : "Sıradaki yarış"}
                </Chip>
                <span className="font-mono text-xs uppercase tracking-widest text-muted">
                  Tur {String(next.round).padStart(2, "0")} · {formatWeekendRange(next.startDate, next.endDate)}
                </span>
              </div>
              <div>
                <h1 id="hero-baslik" lang="en" className="font-display text-7xl font-extrabold uppercase leading-[0.88]">
                  {next.name}
                </h1>
                <p className="mt-3 text-lg text-muted">
                  {next.circuit.name} · {[next.circuit.locality, next.circuit.country].filter(Boolean).join(", ")}
                </p>
              </div>
              {race?.startsAt && <Countdown target={race.startsAt.toISOString()} size="lg" />}
              <ul className="grid grid-cols-2 gap-x-6 rounded-xl border border-subtle bg-surface/70 px-5 py-2">
                {next.sessions.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-3 border-b border-subtle/60 py-2 last:border-0 [&:nth-last-child(2):nth-child(odd)]:border-0">
                    <span className="text-sm">{SESSION_LABELS[s.type].long}</span>
                    <span className="font-mono text-xs text-muted">{s.startsAt ? timeFmt.format(s.startsAt) : "—"}</span>
                  </li>
                ))}
              </ul>
              <div>
                <PrimaryLink href={`/sezon/${data.year}/${next.round}`}>Yarış haftası sayfası →</PrimaryLink>
              </div>
            </>
          ) : (
            <Suspense fallback={<OffSeason data={data} opener={null} />}>
              <OffSeasonWithOpener data={data} />
            </Suspense>
          )}
        </div>

        <div className="min-w-0">
          {outline && week ? (
            <>
              <TrackViewer outline={outline} name={week.circuit.name} variant="hero" />
              {!next && (
                <p className="mt-2 text-right font-mono text-[11px] uppercase tracking-widest text-muted">
                  Son pist · {week.circuit.name}
                </p>
              )}
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** The next calendar comes from the network, so the hero does not wait for it (or fail with it). */
async function OffSeasonWithOpener({ data }: { data: HomeData }) {
  let opener: SeasonOpener | null = null;
  try {
    opener = await getSeasonOpener(data.year + 1);
  } catch (err) {
    console.error("next season calendar", err);
  }
  return <OffSeason data={data} opener={opener} />;
}

/** Winter break: countdown to the next season's first race, and the champion. */
function OffSeason({ data, opener }: { data: HomeData; opener: SeasonOpener | null }) {
  const champion = data.standings.drivers[0];
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Chip tone="teal" dot="var(--accent-teal)">{opener ? "Kış arası" : "Sezon tamamlandı"}</Chip>
        <span className="font-mono text-xs uppercase tracking-widest text-muted">
          {data.year} · {data.meetings.length} yarış haftası tamamlandı
        </span>
      </div>
      {opener ? (
        <>
          <div>
            <h1 id="hero-baslik" className="font-display text-7xl font-extrabold uppercase leading-[0.88]">
              {opener.year} sezonuna <span className="text-red">geri sayım</span>
            </h1>
            <p className="mt-3 text-lg text-muted">
              İlk yarış: <span lang="en" className="text-primary">{opener.name}</span> ·{" "}
              {formatWeekendRange(new Date(opener.startDate), opener.endDate ? new Date(opener.endDate) : null)}
              {opener.location && <span lang="en"> · {opener.location}</span>}
            </p>
          </div>
          <Countdown target={opener.raceStart} label="Sezonun ilk startına kadar" size="lg" />
          <p className="font-mono text-xs text-muted">
            Start {timeFmt.format(new Date(opener.raceStart))} TSİ
            {opener.testing &&
              ` · Sezon öncesi testler ${formatWeekendRange(
                new Date(opener.testing.startDate),
                opener.testing.endDate ? new Date(opener.testing.endDate) : null,
              )}`}
          </p>
        </>
      ) : (
        <h1 id="hero-baslik" className="font-display text-7xl font-extrabold uppercase leading-[0.88]">
          {data.year} sezonu <span className="text-red">bitti</span>
        </h1>
      )}
      {champion && (
        <div className="flex items-center gap-4 rounded-xl border border-subtle bg-surface/70 p-4">
          <DriverAvatar {...champion.driver} teamColor={teamColor(champion.team.colorHex)} size={56} />
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-amber">{data.year} şampiyonu</p>
            <p className="font-display text-3xl font-extrabold uppercase leading-none" lang="en">
              {champion.driver.firstName} {champion.driver.lastName}
            </p>
            <p className="mt-1 text-sm text-muted">
              {champion.team.name} · {fmtPts(champion.points)} puan · {champion.wins} galibiyet
            </p>
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        {data.lastWeek && (
          <PrimaryLink href={`/sezon/${data.year}/${data.lastWeek.round}`}>Sezon finaline git →</PrimaryLink>
        )}
        <Link
          href={`/sezon/${data.year}`}
          className="inline-flex min-h-11 items-center rounded-md border border-subtle px-5 text-sm font-bold hover:border-muted"
        >
          Tüm takvim
        </Link>
      </div>
    </>
  );
}

function PrimaryLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center rounded-md bg-red px-5 text-sm font-bold text-bg transition hover:brightness-110"
    >
      {children}
    </Link>
  );
}

/* ───────────── Cards ───────────── */

function Card({
  eyebrow,
  title,
  action,
  children,
  id,
}: {
  eyebrow: string;
  title: string;
  action?: ReactNode;
  children: ReactNode;
  id: string;
}) {
  return (
    <section aria-labelledby={id} className="h-full rounded-xl border border-subtle bg-surface p-6">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">{eyebrow}</p>
          <h2 id={id} className="mt-1 font-display text-3xl font-extrabold uppercase leading-none">
            {title}
          </h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="flex min-h-11 items-center font-mono text-[11px] uppercase tracking-widest text-muted hover:text-primary">
      {children}
    </Link>
  );
}

function LastRace({ week }: { week: RaceWeek }) {
  const race = week.sessions.find((s) => s.type === "RACE");
  const podium = race?.results.filter((r) => r.position != null && r.position <= 3) ?? [];
  return (
    <Card
      id="son-yaris"
      eyebrow={`Son yarış · Tur ${String(week.round).padStart(2, "0")} · ${formatWeekendRange(week.startDate, week.endDate)}`}
      title={week.name}
      action={<MoreLink href={`/sezon/${week.seasonYear}/${week.round}`}>Haftaya git →</MoreLink>}
    >
      <div className="grid items-end gap-6 md:grid-cols-[1.3fr_1fr]">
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
        <div className="flex flex-col gap-3">
          <div className="rounded-lg border border-subtle bg-raised/50 p-4">
            <p className="font-mono text-[10px] uppercase tracking-widest text-muted">Yarış puanım</p>
            <p className="mt-1 flex items-baseline gap-1">
              <span className="font-display text-6xl font-extrabold leading-none text-amber">{week.rating?.score ?? "—"}</span>
              <span className="font-mono text-sm text-muted">/10</span>
            </p>
          </div>
          <div className="rounded-lg border border-subtle bg-raised/50 p-4">
            <p className="font-mono text-[10px] uppercase tracking-widest text-muted">Haftanın pilotu</p>
            {week.rating?.driverOfTheWeek ? (
              <p className="mt-1 font-display text-2xl font-bold uppercase leading-tight" lang="en">
                {week.rating.driverOfTheWeek.firstName} {week.rating.driverOfTheWeek.lastName}
              </p>
            ) : (
              <Link href={`/sezon/${week.seasonYear}/${week.round}#yaris-sonrasi`} className="mt-1 inline-block text-sm text-muted hover:text-primary">
                Henüz seçmedin →
              </Link>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

const fmtPts = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1).replace(".", ","));

function Standings({ standings }: { standings: HomeData["standings"] }) {
  const drivers = standings.drivers.slice(0, 5);
  const teams = standings.teams.slice(0, 5);
  const maxD = drivers[0]?.points || 1;
  const maxT = teams[0]?.points || 1;
  return (
    <Card id="sampiyona" eyebrow="Puan durumu · ilk 5" title="Şampiyona">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <StandingList
          caption="Pilotlar"
          rows={drivers.map((d) => ({
            key: d.driver.id,
            name: d.driver.lastName,
            sub: d.team.name,
            color: teamColor(d.team.colorHex),
            points: d.points,
            share: d.points / maxD,
          }))}
        />
        <StandingList
          caption="Takımlar"
          rows={teams.map((t) => ({
            key: t.team.id,
            name: t.team.name,
            sub: `${t.wins} galibiyet`,
            color: teamColor(t.team.colorHex),
            points: t.points,
            share: t.points / maxT,
          }))}
        />
      </div>
    </Card>
  );
}

function StandingList({
  caption,
  rows,
}: {
  caption: string;
  rows: { key: string; name: string; sub: string; color: string; points: number; share: number }[];
}) {
  return (
    <div>
      <p className="mb-2 font-mono text-[11px] uppercase tracking-widest text-muted">{caption}</p>
      <ol className="flex flex-col gap-2.5">
        {rows.map((r, i) => (
          <li key={r.key} className="grid grid-cols-[1.25rem_minmax(0,1fr)_auto] items-center gap-x-2">
            <span className="font-mono text-xs text-muted">{i + 1}</span>
            <span className="min-w-0">
              <span className="block truncate font-display text-lg font-bold uppercase leading-tight" lang="en">
                {r.name}
              </span>
              <span className="mt-1 block h-1 rounded-full bg-raised">
                <span className="block h-1 rounded-full" style={{ width: `${Math.max(4, r.share * 100)}%`, background: r.color }} />
              </span>
            </span>
            <span className="font-mono text-sm tabular-nums">{fmtPts(r.points)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

const noteDate = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", timeZone: "Europe/Istanbul" });

function RecentNotes({ notes, year }: { notes: HomeData["recentNotes"]; year: number }) {
  return (
    <section aria-labelledby="son-notlar" className="h-full rounded-xl bg-paper p-6 text-ink shadow-[inset_0_0_0_1px_rgba(43,38,32,0.08)]">
      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 id="son-notlar" className="font-hand text-4xl font-bold leading-none">
          Son notlarım
        </h2>
        <Link
          href="/gunluk"
          className="flex min-h-11 items-center font-mono text-[11px] uppercase tracking-widest text-ink/75 hover:text-ink"
        >
          Günlüğüm →
        </Link>
      </div>
      {notes.length === 0 ? (
        <p className="font-serif text-lg italic text-ink/70">
          Henüz not yok. Bir yarış haftası aç ve seans notlarına yazmaya başla.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {notes.map((n) => {
            const where = n.session ? SESSION_LABELS[n.session.type].long : "Hafta notu";
            const hash = n.session ? `#seans-${n.session.type.toLowerCase()}` : "#yaris-sonrasi";
            return (
              <li key={n.id}>
                <Link
                  href={`/sezon/${year}/${n.meeting.round}${hash}`}
                  className="flex h-full flex-col rounded-lg bg-paper-card p-4 shadow-[0_1px_0_rgba(43,38,32,0.12),0_0_0_1px_rgba(43,38,32,0.08)] transition hover:-translate-y-0.5"
                >
                  <span className="font-mono text-[10px] uppercase tracking-widest text-ink/60">
                    <span lang="en">{n.meeting.name.replace(/\s*Grand Prix.*$/i, "")}</span> · {where} · {noteDate.format(n.updatedAt)}
                  </span>
                  <span className="mt-2 line-clamp-3 flex-1 font-serif text-[17px] italic leading-snug">
                    {notePreview(n.body, 180) ?? "…"}
                  </span>
                  {n.drivers.length > 0 && (
                    <span className="mt-3 flex flex-wrap gap-1.5">
                      {n.drivers.map(({ driver }) => (
                        <span key={driver.id} className="rounded-full bg-ink/5 px-2 py-0.5 font-sans text-xs text-ink/80" lang="en">
                          {driver.lastName}
                        </span>
                      ))}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function MySeason({ data }: { data: HomeData }) {
  const s = data.mySeason;
  const pct = s.totalRounds ? (s.rated / s.totalRounds) * 100 : 0;
  return (
    <Card id="sezonum" eyebrow="Günlük" title="Benim sezonum">
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Puanlanan yarış">
          <span className="font-display text-5xl font-extrabold leading-none">{s.rated}</span>
          <span className="font-mono text-sm text-muted">/{s.totalRounds}</span>
          <span className="mt-2 block h-1 rounded-full bg-raised">
            <span className="block h-1 rounded-full bg-teal" style={{ width: `${pct}%` }} />
          </span>
        </Stat>
        <Stat label="Ortalama puan">
          <span className="font-display text-5xl font-extrabold leading-none text-amber">
            {s.avg != null ? s.avg.toFixed(1).replace(".", ",") : "—"}
          </span>
          <span className="font-mono text-sm text-muted">/10</span>
        </Stat>
        <Stat label="Yazılan not">
          <span className="font-display text-5xl font-extrabold leading-none">{s.noteCount}</span>
        </Stat>
        <Stat label="En sevdiğim yarış">
          {s.best ? (
            <Link href={`/sezon/${data.year}/${s.best.meeting.round}`} className="block hover:text-amber">
              <span className="block font-display text-xl font-bold uppercase leading-tight" lang="en">
                {s.best.meeting.name.replace(/\s*Grand Prix.*$/i, "")}
              </span>
              <span className="font-mono text-xs text-amber">{s.best.score}/10</span>
            </Link>
          ) : (
            <span className="text-sm text-muted">Henüz puan yok</span>
          )}
        </Stat>
      </div>
      <p className="mt-4 border-t border-subtle pt-4 text-sm text-muted">
        En çok haftanın pilotu seçtiğin:{" "}
        {s.topDotw ? (
          <span className="text-primary" lang="en">
            {s.topDotw.name} ({s.topDotw.count} kez)
          </span>
        ) : (
          "henüz yok"
        )}
      </p>
    </Card>
  );
}

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-subtle bg-raised/40 p-4">
      <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-muted">{label}</p>
      {children}
    </div>
  );
}

/* ───────────── Season strip ───────────── */

function SeasonStrip({ data }: { data: HomeData }) {
  const nextRound = data.nextWeek?.round;
  return (
    <section aria-labelledby="sezon-seridi" className="rounded-xl border border-subtle bg-surface p-6">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">{data.meetings.length} yarış haftası</p>
          <h2 id="sezon-seridi" className="mt-1 font-display text-3xl font-extrabold uppercase leading-none">
            {data.year} takvimi
          </h2>
        </div>
        <MoreLink href={`/sezon/${data.year}`}>Kartlarla gör →</MoreLink>
      </div>
      <ol className="grid grid-cols-6 gap-2 lg:grid-cols-12">
        {data.meetings.map((m) => {
          const isNext = m.round === nextRound;
          const done = !!m.winner;
          return (
            <li key={m.id}>
              <Link
                href={`/sezon/${data.year}/${m.round}`}
                className={`relative flex h-full flex-col overflow-hidden rounded-md border bg-raised/40 px-3 pb-2.5 pt-3 transition-colors hover:border-muted ${
                  isNext ? "border-red" : "border-subtle"
                }`}
              >
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-1"
                  style={{ background: done ? teamColor(m.winner!.team.colorHex) : "var(--border-subtle)" }}
                />
                <span className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-muted">
                  <span>{String(m.round).padStart(2, "0")}</span>
                  {m.isSprintWeekend && <span className="text-amber">S</span>}
                </span>
                <span className="mt-1 truncate font-display text-lg font-bold uppercase leading-tight" lang="en">
                  {m.name.replace(/\s*Grand Prix.*$/i, "")}
                </span>
                <span className="font-mono text-[10px] text-muted">{formatWeekendRange(m.startDate, m.endDate)}</span>
                <span className="mt-2 flex items-center justify-between gap-1 text-xs">
                  <span className="truncate text-muted" lang="en">
                    {done ? m.winner!.driver.code ?? m.winner!.driver.lastName : isNext ? "Sıradaki" : "—"}
                  </span>
                  <span className={`font-mono ${m.score != null ? "text-amber" : "text-muted/60"}`}>
                    {m.score ?? "–"}
                    <span className="sr-only"> puan</span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function HomeSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-6 pt-10" aria-busy="true" aria-label="Ana sayfa yükleniyor">
      <div className="h-80 animate-pulse rounded-xl bg-surface" />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-72 animate-pulse rounded-xl bg-surface" />
        <div className="h-72 animate-pulse rounded-xl bg-surface" />
      </div>
    </div>
  );
}
