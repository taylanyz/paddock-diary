"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { setPendingNoteDraft } from "@/lib/page-events";
import { stopRadio, toggleRadio, usePlayingRadio } from "@/lib/radio-player";
import { SESSION_LABELS, sessionKind, type SessionKind } from "@/server/queries/format";
import type { ArchiveClip, ArchiveWeek } from "../archive";

type Filter = SessionKind | "all";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Tümü" },
  { id: "race", label: "Yarış ve sprint" },
  { id: "qualifying", label: "Sıralama" },
  { id: "practice", label: "Antrenman" },
];

const timeFmt = new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });

function lapText(c: ArchiveClip): string | null {
  if (!c.lap) return null;
  if (c.lap.phase === "race") return `Tur ${c.lap.lap}`;
  return c.lap.phase === "before" ? "Start öncesi" : "Bitiş sonrası";
}

/** Clips per race week (newest open), with a session filter, play and "add to note". */
export function RadioArchiveList({ weeks, driverId, year }: { weeks: ArchiveWeek[]; driverId: string; year: number }) {
  const router = useRouter();
  const playing = usePlayingRadio();
  const [filter, setFilter] = useState<Filter>("all");

  // Leaving the page stops the clip.
  useEffect(() => () => stopRadio(), []);

  const matches = (c: ArchiveClip, f: Filter) => f === "all" || sessionKind(c.sessionType) === f;
  const count = (f: Filter) => weeks.reduce((n, w) => n + w.clips.filter((c) => matches(c, f)).length, 0);
  const shown = weeks.map((w) => ({ ...w, clips: w.clips.filter((c) => matches(c, filter)) })).filter((w) => w.clips.length);

  const addToNote = (week: ArchiveWeek, c: ArchiveClip) => {
    setPendingNoteDraft({
      sessionId: c.sessionId,
      doc: { type: "doc", content: [{ type: "paragraph" }] },
      driverIds: [driverId],
      lap: c.lap?.lap ?? null,
      radio: { url: c.url, at: c.at, driverId },
    });
    router.push(`/sezon/${year}/${week.round}#seans-${c.sessionType.toLowerCase()}`);
  };

  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label="Seans türü" className="flex flex-wrap gap-1.5">
        {FILTERS.map((f) => {
          const n = count(f.id);
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              aria-pressed={filter === f.id}
              disabled={n === 0}
              className="min-h-11 rounded-full border border-subtle px-4 text-sm text-muted hover:bg-raised hover:text-primary focus-visible:outline-2 focus-visible:outline-amber disabled:opacity-50 aria-pressed:border-amber aria-pressed:text-amber"
            >
              {f.label} <span className="font-mono text-xs">{n}</span>
            </button>
          );
        })}
      </div>

      <div className="divide-y divide-subtle rounded-lg border border-subtle">
        {shown.map((w, i) => (
          <details key={`${filter}-${w.round}`} open={i === 0} className="group">
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 px-4 hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber [&::-webkit-details-marker]:hidden">
              <span aria-hidden className="text-muted transition-transform group-open:rotate-90">
                ›
              </span>
              <span className="w-12 font-mono text-xs text-muted">Tur {w.round}</span>
              <span lang="en" className="flex-1 font-display text-xl font-bold uppercase leading-tight">
                {w.name}
              </span>
              <span className="font-mono text-xs text-muted">{w.clips.length} kayıt</span>
            </summary>
            <div className="border-t border-subtle px-2 pb-2">
              <ul className="grid gap-x-4 md:grid-cols-2">
                {w.clips.map((c) => {
                  const on = playing === c.url;
                  const session = SESSION_LABELS[c.sessionType].long;
                  const lap = lapText(c);
                  const time = timeFmt.format(new Date(c.at));
                  const what = [w.name, session, lap, time].filter(Boolean).join(", ");
                  return (
                    <li key={c.url} className={`flex items-center gap-3 rounded-md px-2 py-1 text-sm ${on ? "bg-raised" : ""}`}>
                      <button
                        type="button"
                        onClick={() => toggleRadio(c.url)}
                        aria-pressed={on}
                        aria-label={`${on ? "Durdur" : "Dinle"}: ${what}`}
                        className={`flex size-11 shrink-0 items-center justify-center rounded-md border focus-visible:outline-2 focus-visible:outline-amber ${
                          on ? "border-amber text-amber" : "border-subtle text-primary hover:bg-raised"
                        }`}
                      >
                        <span aria-hidden>{on ? "■" : "▶"}</span>
                      </button>
                      <span>{session}</span>
                      {lap && <span className="font-mono text-xs tabular-nums text-muted">{lap}</span>}
                      <span className="font-mono text-xs tabular-nums text-muted">{time}</span>
                      {on && (
                        <span className="text-xs text-amber" aria-live="polite">
                          çalıyor…
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => addToNote(w, c)}
                        aria-label={`Nota ekle: ${what}`}
                        className="ml-auto min-h-11 shrink-0 rounded-md px-3 font-mono text-[11px] uppercase tracking-widest text-muted hover:bg-raised hover:text-primary focus-visible:outline-2 focus-visible:outline-amber"
                      >
                        Nota ekle
                      </button>
                    </li>
                  );
                })}
              </ul>
              <Link
                href={`/sezon/${year}/${w.round}`}
                className="inline-flex min-h-11 items-center px-2 font-mono text-[11px] uppercase tracking-widest text-muted hover:text-primary"
              >
                Yarış haftasına git →
              </Link>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
