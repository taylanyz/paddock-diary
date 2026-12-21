import Link from "next/link";
import { SampleBadge } from "@/components/ui";
import { NoteContent } from "@/features/diary/components/NoteContent";
import { handHeading, inkButton, noteProse, paperCard, paperSection, ruled } from "@/features/diary/components/styles";
import { parseNoteBody } from "@/features/diary/lib/note-body";
import { SESSION_LABELS } from "@/server/queries/format";
import type { SessionType } from "@/generated/prisma/enums";
import type { CircuitNoteWeek } from "../server";

/**
 * §4.3 item 9: read-only paper cards of the user's notes at this circuit.
 * Editing stays on the race week page ("Yeni not ekle" goes there).
 */
export function MyNotes({ weeks, addHref }: { weeks: CircuitNoteWeek[]; addHref: string | null }) {
  return (
    <div className={paperSection}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className={handHeading}>Bu pistte yazdıklarım</p>
        {addHref && (
          <Link href={addHref} className={inkButton}>
            Yeni not ekle
          </Link>
        )}
      </div>
      {weeks.length === 0 ? (
        <p className="font-serif text-lg italic text-ink/70">Bu pist için henüz notun yok.</p>
      ) : (
        <ul className="grid gap-5 lg:grid-cols-2">
          {weeks.map((w) => (
            <li key={w.meetingId} className={`${paperCard} flex flex-col gap-3 p-5`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-hand text-4xl font-bold leading-none text-ink">{w.seasonYear}</p>
                  <p className="mt-1 text-sm text-ink/70" lang="en">
                    {w.name}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  {w.isSample && <SampleBadge />}
                  {w.score != null && (
                    <p className="font-hand text-3xl font-bold leading-none text-ink-red">
                      {w.score}
                      <span className="text-lg text-ink/60">/10</span>
                    </p>
                  )}
                </div>
              </div>
              {w.driverOfTheWeek && (
                <p className="text-sm text-ink/80">
                  Haftanın pilotu: <span className="font-semibold" lang="en">{w.driverOfTheWeek}</span>
                </p>
              )}
              {w.notes.length === 0 ? (
                <p className="font-serif italic text-ink/60">Bu hafta için yalnızca puan verilmiş.</p>
              ) : (
                <div className={`${ruled} flex flex-col gap-[28px]`}>
                  {w.notes.map((n) => (
                    <div key={n.id}>
                      {(n.sessionType || n.lap != null) && (
                        <p className="font-mono text-[11px] uppercase tracking-widest text-ink/60">
                          {n.sessionType ? SESSION_LABELS[n.sessionType as SessionType]?.long : "Hafta notu"}
                          {n.lap != null && ` · Tur ${n.lap}`}
                        </p>
                      )}
                      <div className={noteProse}>
                        <NoteContent doc={parseNoteBody(n.body)} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <Link
                href={`/sezon/${w.seasonYear}/${w.round}#yaris-sonrasi`}
                className="mt-auto inline-flex min-h-11 items-center self-start text-sm font-medium text-ink-red underline-offset-4 hover:underline"
              >
                Yarış sayfasında aç →
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
