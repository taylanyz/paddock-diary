import Link from "next/link";
import { DriverChip } from "@/features/diary/components/DriverChip";
import { NoteContent } from "@/features/diary/components/NoteContent";
import { noteProse, paperCard } from "@/features/diary/components/styles";
import { parseNoteBody } from "@/features/diary/lib/note-body";
import { SESSION_LABELS } from "@/server/queries/format";
import { makeSnippet } from "../lib/text";
import type { NoteHit } from "../queries";

const dateFmt = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric" });

export function noteHref(hit: Pick<NoteHit, "id" | "year" | "round">) {
  return `/sezon/${hit.year}/${hit.round}#not-${hit.id}`;
}

/** Where the note sits: session (or weekend) and lap. */
export function noteWhere(hit: Pick<NoteHit, "sessionType" | "lap">) {
  const session = hit.sessionType ? SESSION_LABELS[hit.sessionType].long : "Hafta notu";
  return hit.lap != null ? `${session} · Tur ${hit.lap}` : session;
}

/**
 * A note on paper, outside its race week page. `terms` → a short excerpt with the
 * matches marked (search); without terms the whole note is shown (driver/team pages).
 */
export function NoteHitCard({
  hit,
  terms,
  showMeeting = true,
}: {
  hit: NoteHit;
  terms?: string[];
  /** false when the card is already under its race week heading */
  showMeeting?: boolean;
}) {
  const snippet = terms ? makeSnippet(hit.bodyText, terms) : null;
  return (
    <article className={`${paperCard} flex flex-col gap-3 p-4`}>
      <header className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 font-sans not-italic">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          {showMeeting && (
            <h3 className="font-hand text-2xl font-bold leading-none" lang="en">
              {hit.meetingName}
            </h3>
          )}
          <span className="font-mono text-[11px] uppercase tracking-widest text-ink/75">
            {showMeeting && `${hit.year} · ${hit.round}. yarış · `}
            {noteWhere(hit)}
          </span>
        </div>
        <span className="font-mono text-[11px] text-ink/70">{dateFmt.format(hit.createdAt)}</span>
      </header>

      <div className={noteProse}>
        {snippet ? (
          <p>
            {snippet.map((part, i) =>
              part.hit ? (
                <mark key={i} className="rounded-sm bg-amber/45 px-0.5 text-ink not-italic">
                  {part.text}
                </mark>
              ) : (
                <span key={i}>{part.text}</span>
              ),
            )}
          </p>
        ) : (
          <NoteContent doc={parseNoteBody(hit.body)} />
        )}
      </div>

      {(hit.drivers.length > 0 || hit.hasRadio) && (
        <div className="flex flex-wrap items-center gap-1.5">
          {hit.hasRadio && (
            <span className="rounded-full border border-ink/25 px-2.5 py-1 font-mono text-[11px] uppercase tracking-widest text-ink/80 not-italic">
              Telsiz kaydı
            </span>
          )}
          {hit.drivers.length > 0 && (
            <ul aria-label="Etiketlenen pilotlar" className="flex flex-wrap gap-1.5">
              {hit.drivers.map((d) => (
                <li key={d.id}>
                  <DriverChip driver={d} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <footer className="border-t border-ink/10 pt-1">
        <Link
          href={noteHref(hit)}
          className="inline-flex min-h-11 items-center gap-1 font-sans text-sm font-bold not-italic text-ink-red underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-red"
        >
          Notu yarış haftasında aç <span aria-hidden>→</span>
          <span className="sr-only">
            {" "}
            ({hit.meetingName} {hit.year}, {noteWhere(hit)})
          </span>
        </Link>
      </footer>
    </article>
  );
}
