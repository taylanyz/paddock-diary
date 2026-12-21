import Link from "next/link";
import { ButtonLink, Chip, Countdown, SampleBadge } from "@/components/ui";
import { isTrackOutline, TrackViewer } from "@/features/track-map";
import { formatDateLong } from "@/server/queries/format";
import type { CircuitMeeting } from "../server";

type Props = {
  circuit: {
    id: string;
    name: string;
    locality: string | null;
    country: string | null;
    lengthKm: number | null;
    firstGpYear: number | null;
    trackOutline: unknown;
  };
  week: { thisWeek: CircuitMeeting | null; last: CircuitMeeting | null; next: CircuitMeeting | null };
  racesHeld: number | null;
  firstYear: number | null;
  now: Date;
};

export const weekHref = (m: CircuitMeeting) => `/sezon/${m.seasonYear}/${m.round}`;

/** §4.3 item 1: name, place, "Bu hafta" or "Son yarış", big 3D track, quick facts. */
export function CircuitHeader({ circuit, week, racesHeld, firstYear, now }: Props) {
  const outline = isTrackOutline(circuit.trackOutline) ? circuit.trackOutline : null;
  const place = [circuit.locality, circuit.country].filter(Boolean).join(", ");
  const { thisWeek, last, next } = week;
  const lapsFrom = last ?? thisWeek;
  const facts = [
    { label: "Uzunluk", value: circuit.lengthKm ? `${circuit.lengthKm.toFixed(3).replace(".", ",")} km` : "—" },
    { label: "Tur", value: lapsFrom?.laps ?? "—" },
    { label: "Viraj", value: outline?.corners.length ? String(outline.corners.length) : "—" },
    { label: "İlk yarış", value: firstYear ?? circuit.firstGpYear ?? "—" },
    { label: "Düzenlenen", value: racesHeld ?? "—" },
  ];
  const raceAhead = thisWeek?.raceStartsAt && thisWeek.raceStartsAt > now ? thisWeek.raceStartsAt : null;
  const linkTo = thisWeek ?? last ?? next;

  return (
    <section
      id="pist-ozet"
      aria-labelledby="pist-baslik"
      className="border-b border-subtle bg-[radial-gradient(ellipse_at_75%_40%,#1A1D24_0%,var(--bg-base)_65%)]"
    >
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-6 pb-10 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          <nav aria-label="Konum" className="font-mono text-[11px] uppercase tracking-widest text-muted">
            <Link href="/pist" className="hover:text-primary">
              Pistler
            </Link>
            <span aria-hidden> / </span>
            <span>{circuit.country ?? circuit.id}</span>
          </nav>
          <div className="flex flex-wrap gap-2">
            {linkTo?.isSample && <SampleBadge />}
            {thisWeek ? (
              <Chip tone="red" dot="var(--accent-red)">
                Bu hafta
              </Chip>
            ) : last ? (
              <Chip>Son yarış: {formatDateLong(last.raceStartsAt ?? last.endDate ?? last.startDate)}</Chip>
            ) : null}
            {!thisWeek && next && (
              <Chip tone="amber" dot="var(--accent-amber)">
                Sıradaki: {formatDateLong(next.startDate)}
              </Chip>
            )}
          </div>
          <div>
            <h1 id="pist-baslik" lang="en" className="font-display text-7xl font-extrabold uppercase leading-[0.88]">
              {circuit.name}
            </h1>
            {place && <p className="mt-3 text-lg text-muted">{place}</p>}
          </div>

          {raceAhead && <Countdown target={raceAhead.toISOString()} />}

          <dl className="grid grid-cols-5 gap-px overflow-hidden rounded-xl border border-subtle bg-subtle">
            {facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse gap-1 bg-surface px-3.5 py-3">
                <dt className="font-mono text-[10px] uppercase tracking-widest text-muted">{f.label}</dt>
                <dd className="whitespace-nowrap font-display text-2xl font-bold uppercase leading-none">{f.value}</dd>
              </div>
            ))}
          </dl>

          {linkTo && (
            <div className="flex flex-wrap gap-3">
              <ButtonLink href={weekHref(linkTo)} variant={thisWeek ? "primary" : "secondary"}>
                {thisWeek ? "Bu haftanın yarış sayfasına git" : `${linkTo.seasonYear} yarış sayfası`}
              </ButtonLink>
            </div>
          )}
        </div>

        <div className="min-w-0">
          {outline ? (
            <TrackViewer outline={outline} name={circuit.name} variant="hero" />
          ) : (
            <div className="grid aspect-[10/6] place-items-center rounded-xl border border-dashed border-subtle text-sm text-muted">
              {circuit.name} için pist verisi henüz yok.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
