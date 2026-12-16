import Link from "next/link";
import { SampleBadge } from "./chip";

type RaceWeekCardProps = {
  href: string;
  round: number;
  dateText: string;
  name: string;
  place: string;
  /** Stripe colour: winner's team colour once the race is run. */
  stripeColor?: string;
  winnerText?: string | null;
  noteQuote?: string | null;
  score?: number | null;
  noteCount: number;
  isSprint?: boolean;
  isSample?: boolean;
};

/**
 * Race-week card — CLAUDE.md §8.5: colour stripe, round + date, GP name,
 * note quote, score, note count. The whole card is one link.
 */
export function RaceWeekCard({
  href,
  round,
  dateText,
  name,
  place,
  stripeColor = "var(--border-subtle)",
  winnerText,
  noteQuote,
  score,
  noteCount,
  isSprint,
  isSample,
}: RaceWeekCardProps) {
  return (
    <Link
      href={href}
      className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-subtle bg-surface p-5 pl-6 transition-colors hover:border-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
    >
      <span aria-hidden className="absolute inset-y-0 left-0 w-1.5" style={{ background: stripeColor }} />

      <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-widest text-muted">
        <span>
          Tur {String(round).padStart(2, "0")} · {dateText}
        </span>
        {isSprint && <span className="text-amber">Sprint</span>}
      </div>

      <h3 lang="en" className="mt-3 font-display text-3xl font-extrabold uppercase leading-[0.95] group-hover:text-white">
        {name}
      </h3>
      <p className="mt-1 text-sm text-muted">{place}</p>

      {winnerText && (
        <p className="mt-3 font-mono text-xs uppercase tracking-wider">
          <span className="text-muted">Kazanan </span>
          <span lang="en">{winnerText}</span>
        </p>
      )}

      <blockquote className="mt-4 flex-1 font-serif text-[15px] italic leading-snug text-primary/80">
        {noteQuote ? `“${noteQuote}”` : <span className="text-muted">Henüz not yok.</span>}
      </blockquote>

      <div className="mt-5 flex items-end justify-between gap-2 border-t border-subtle pt-4">
        <div className="flex items-baseline gap-1">
          <span className="font-display text-3xl font-extrabold leading-none text-amber">{score ?? "—"}</span>
          <span className="font-mono text-[11px] text-muted">/10</span>
          <span className="sr-only">yarış puanı</span>
        </div>
        <div className="flex items-center gap-2">
          {isSample && <SampleBadge />}
          <span className="font-mono text-[11px] uppercase tracking-widest text-muted">{noteCount} not</span>
        </div>
      </div>
    </Link>
  );
}
