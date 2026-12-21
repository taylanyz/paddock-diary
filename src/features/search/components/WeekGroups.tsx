import Link from "next/link";
import { handHeading, paperSection } from "@/features/diary/components/styles";
import { groupByWeek, type NoteHit } from "../queries";
import { NoteHitCard } from "./NoteHitCard";

/** Notes on paper, grouped under their race week (newest week first). */
export function WeekGroups({ heading, notes, empty }: { heading: string; notes: NoteHit[]; empty: string }) {
  const groups = groupByWeek(notes);
  return (
    <section aria-labelledby="notlar" className={`${paperSection} flex flex-col gap-5`}>
      <header className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="notlar" className={handHeading}>
          {heading}
        </h2>
        <span className="font-mono text-[11px] uppercase tracking-widest text-ink/75">
          {notes.length} not · {groups.length} yarış haftası
        </span>
      </header>
      {groups.length === 0 ? (
        <p className="font-serif text-lg italic text-ink/80">{empty}</p>
      ) : (
        groups.map((g) => (
          <section key={g.meetingId} aria-labelledby={`hafta-${g.meetingId}`} className="flex flex-col gap-3">
            <h3
              id={`hafta-${g.meetingId}`}
              className="flex flex-wrap items-baseline gap-x-3 border-b border-ink/15 pb-1 font-sans not-italic"
            >
              <Link
                href={`/sezon/${g.year}/${g.round}`}
                lang="en"
                className="inline-flex min-h-11 items-center font-hand text-2xl font-bold text-ink hover:text-ink-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-red"
              >
                {g.meetingName}
              </Link>
              <span className="font-mono text-[11px] uppercase tracking-widest text-ink/75">
                {g.year} · {g.round}. yarış
              </span>
            </h3>
            <ol className="flex flex-col gap-3">
              {g.notes.map((n) => (
                <li key={n.id}>
                  <NoteHitCard hit={n} showMeeting={false} />
                </li>
              ))}
            </ol>
          </section>
        ))
      )}
    </section>
  );
}

/** Small stat card on the dark surface (§8.5): label, one big number, short text. */
export function StatCard({ label, value, note, tone = "amber" }: { label: string; value: number | string; note?: string; tone?: "amber" | "teal" | "red" }) {
  const color = { amber: "text-amber", teal: "text-teal", red: "text-red" }[tone];
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-subtle bg-surface p-4">
      <dt className="font-mono text-[11px] uppercase tracking-widest text-muted">{label}</dt>
      <dd className={`font-display text-5xl font-extrabold leading-none ${color}`}>{value}</dd>
      {note && <dd className="text-sm text-muted">{note}</dd>}
    </div>
  );
}
