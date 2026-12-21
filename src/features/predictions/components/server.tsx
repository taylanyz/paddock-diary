import { connection } from "next/server";
import { Suspense } from "react";
import {
  formatPoints,
  KIND_LABELS,
  MAX_WEEKEND_SCORE,
  rate,
  type AccuracyLine,
  type WeekendScore,
} from "../lib/scoring";
import { getMeetingPredictions, getSeasonPredictions } from "../queries";
import { DriverName, LateTag, OUTCOME_STYLE, OutcomeBadge } from "./outcome";
import { PredictionBoard } from "./PredictionBoard";

const startFmt = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "short",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Istanbul",
});

const card = "rounded-2xl border border-subtle bg-surface p-5 sm:p-6";

async function PredictionsInner({ meetingId }: { meetingId: string }) {
  await connection();
  const data = await getMeetingPredictions(meetingId);
  if (!data) {
    return (
      <section className={card}>
        <p className="text-muted">Bu yarış haftası bulunamadı.</p>
      </section>
    );
  }
  const { starts, started, score } = data;
  return (
    <PredictionBoard
      meetingId={meetingId}
      drivers={data.drivers}
      picks={score.picks}
      score={score.score}
      onTimeScore={score.onTimeScore}
      decided={score.decided}
      startLabels={{
        QUALIFYING: starts.QUALIFYING ? `${startFmt.format(starts.QUALIFYING)} TSİ` : null,
        RACE: starts.RACE ? `${startFmt.format(starts.RACE)} TSİ` : null,
      }}
      started={started}
    />
  );
}

/** Pole + podium picks for a weekend, then prediction vs result with a score. */
export function PredictionsPanel({ meetingId }: { meetingId: string }) {
  return (
    <Suspense fallback={<section aria-busy className={`${card} h-72 animate-pulse`} />}>
      <PredictionsInner meetingId={meetingId} />
    </Suspense>
  );
}

async function SummaryInner({ meetingId, href }: { meetingId: string; href: string }) {
  await connection();
  const data = await getMeetingPredictions(meetingId);
  if (!data) return null;
  const { score, drivers } = data;
  const byId = new Map(drivers.map((d) => [d.id, d]));
  const hasPicks = score.picks.some((p) => p.driverId);

  return (
    <section aria-labelledby="tahmin-ozet" className="rounded-xl border border-subtle bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">Tahmin ve gerçek</p>
          <h2 id="tahmin-ozet" className="mt-1 font-display text-2xl font-bold uppercase">
            Pole ve podyum
          </h2>
        </div>
        {score.decided > 0 && hasPicks && (
          <p className="font-display text-3xl font-extrabold leading-none text-amber">
            {formatPoints(score.score)}
            <span className="text-base text-muted">/{MAX_WEEKEND_SCORE}</span>
            <span className="sr-only"> hafta puanı</span>
          </p>
        )}
      </div>
      {hasPicks ? (
        <ul className="mt-3 divide-y divide-subtle">
          {score.picks.map((p) => (
            <li key={p.kind} className="flex min-h-11 items-center justify-between gap-2 text-sm">
              <span className="w-12 shrink-0 font-mono text-[11px] uppercase tracking-widest text-muted">
                {KIND_LABELS[p.kind].short}
              </span>
              <span className="flex min-w-0 flex-1 items-center gap-2">
                <DriverName driver={p.driverId ? byId.get(p.driverId) : undefined} />
                {p.driverId && p.late && <span className="sr-only">(sonradan girildi)</span>}
              </span>
              <OutcomeBadge outcome={p.outcome} compact />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted">Bu hafta için tahmin girmedin.</p>
      )}
      {score.picks.some((p) => p.driverId && p.late) && (
        <p className="mt-2">
          <LateTag />
        </p>
      )}
      <a
        href={href}
        className="mt-3 inline-flex min-h-11 items-center text-sm text-muted underline-offset-4 hover:text-primary hover:underline"
      >
        {hasPicks ? "Ayrıntı ve düzenleme →" : "Tahmin gir →"}
      </a>
    </section>
  );
}

/** Compact prediction-vs-result card for the race week overview. */
export function PredictionSummary({ meetingId, href = "#yaris-sonrasi" }: { meetingId: string; href?: string }) {
  return (
    <Suspense
      fallback={<section aria-busy className="h-48 animate-pulse rounded-xl border border-subtle bg-surface" />}
    >
      <SummaryInner meetingId={meetingId} href={href} />
    </Suspense>
  );
}

/* ───────────── Season ───────────── */

export { getSeasonPredictions };

function AccuracyStat({ label, line }: { label: string; line: AccuracyLine }) {
  const pct = rate(line.onTime);
  const differs = line.all.total !== line.onTime.total;
  return (
    <div className="flex flex-col-reverse gap-1 bg-surface px-4 py-3">
      <dt className="font-mono text-[10px] uppercase tracking-widest text-muted">{label}</dt>
      <dd className="flex flex-wrap items-baseline gap-x-2">
        <span className="font-display text-3xl font-extrabold leading-none tabular-nums text-teal">
          {line.onTime.hits}/{line.onTime.total}
        </span>
        <span className="font-mono text-xs text-muted">{pct == null ? "—" : `%${pct}`}</span>
        {differs && (
          <span className="w-full font-mono text-[11px] text-muted">
            sonradan girilenlerle {line.all.hits}/{line.all.total}
          </span>
        )}
      </dd>
    </div>
  );
}

/** "Tahmin isabeti" strip for a season: pole, winner, exact podium spots (on time, plus all). */
export function SeasonAccuracyStrip({ data }: { data: Awaited<ReturnType<typeof getSeasonPredictions>> }) {
  const a = data.accuracy;
  if (a.weekends === 0) {
    return (
      <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
        Tahmin isabeti · bu sezon henüz tahmin yok
      </p>
    );
  }
  return (
    <section aria-labelledby="tahmin-isabeti" className="flex flex-wrap items-stretch gap-4">
      <div className="flex flex-col justify-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">{a.weekends} hafta</p>
        <h2 id="tahmin-isabeti" className="font-display text-2xl font-extrabold uppercase leading-none">
          Tahmin isabeti
        </h2>
        <p className="mt-1 font-mono text-[11px] text-muted">
          Puan {formatPoints(a.points.onTime)}
          {a.lateCount > 0 && ` · sonradan girilenlerle ${formatPoints(a.points.all)}`}
        </p>
      </div>
      <dl className="grid flex-1 grid-cols-3 gap-px overflow-hidden rounded-xl border border-subtle bg-subtle">
        <AccuracyStat label="Pole" line={a.pole} />
        <AccuracyStat label="Kazanan" line={a.winner} />
        <AccuracyStat label="Podyum sırası" line={a.podium} />
      </dl>
    </section>
  );
}

const MARK: Record<string, string> = {
  hit: "bg-teal border-teal",
  partial: "bg-amber/40 border-amber",
  miss: "bg-transparent border-muted",
  pending: "bg-transparent border-subtle border-dashed",
  empty: "bg-transparent border-subtle border-dashed",
};

/** Tiny per-race marker for a calendar card: one square per pick + the weekend score. */
export function PredictionMarker({ score }: { score: WeekendScore }) {
  const text = score.picks
    .map(
      (p) =>
        `${KIND_LABELS[p.kind].short} ${OUTCOME_STYLE[p.outcome].short}${p.driverId && p.late ? " (sonradan)" : ""}`,
    )
    .join(", ");
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border border-subtle bg-raised px-2 py-1"
      title={`Tahmin: ${text}`}
    >
      <span className="sr-only">Tahmin: {text}.</span>
      {score.picks.map((p) => (
        <span key={p.kind} aria-hidden className={`size-2.5 rounded-sm border ${MARK[p.outcome]}`} />
      ))}
      {score.decided > 0 && (
        <span className="font-mono text-[10px] tabular-nums text-amber">
          {formatPoints(score.score)}
          <span className="sr-only"> / {MAX_WEEKEND_SCORE} tahmin puanı</span>
        </span>
      )}
    </span>
  );
}
