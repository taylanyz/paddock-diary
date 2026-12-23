"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { emitPageEvent, onPageEvent, takePendingNoteDraft, type NoteDraftDetail } from "@/lib/page-events";
import { createNote, deleteNote, updateNote } from "../actions";
import { parseNoteBody, type NoteDoc } from "../lib/note-body";
import type { CompareContext, DiaryDriver, DiaryNote, NoteRadio } from "../lib/types";
import { DriverChip } from "./DriverChip";
import { NoteContent } from "./NoteContent";
import { NoteEditor } from "./NoteEditor";
import { RadioAttachment } from "./RadioAttachment";
import { handHeading, inkGhostButton, noteProse, paperCard, paperSection } from "./styles";

type Props = {
  meetingId: string;
  sessionId: string | null;
  heading: string;
  notes: DiaryNote[];
  drivers: DiaryDriver[];
  /** set when the session has telemetry: notes get a "compare laps" button */
  compare?: CompareContext | null;
};

type Draft = { key: number; doc: NoteDoc; driverIds: string[]; lap: number | null; radio: NoteRadio | null };

/** Drivers and lap to open in the telemetry panel for a note. */
function compareTarget(note: DiaryNote, ctx: CompareContext) {
  const inSession = note.driverIds.filter((id) => ctx.driverIds.includes(id));
  const a = inSession[0] ?? ctx.driverIds[0];
  const b = inSession[1] ?? ctx.driverIds.find((id) => id !== a) ?? null;
  return { a, b };
}

export function NotesBoard({ meetingId, sessionId, heading, notes, drivers, compare }: Props) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const newNoteRef = useRef<HTMLDivElement>(null);

  // The summary card and the replay's team radio list hand drafts over with a page event.
  useEffect(() => {
    if (!sessionId) return;
    const apply = (d: NoteDraftDetail) => {
      if (d.sessionId !== sessionId) return;
      setDraft((prev) => ({
        key: (prev?.key ?? 0) + 1,
        doc: d.doc as NoteDoc,
        driverIds: d.driverIds,
        lap: d.lap ?? null,
        radio: d.radio ?? null,
      }));
      newNoteRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    };
    // A draft handed over from another page; wait for the tabs and the router's own scroll.
    const timer = setTimeout(() => {
      const waiting = takePendingNoteDraft(sessionId);
      if (waiting) apply(waiting);
    }, 300);
    const off = onPageEvent("paddock:note-draft", apply);
    return () => {
      clearTimeout(timer);
      off();
    };
  }, [sessionId]);

  function openCompare(note: DiaryNote) {
    if (!compare || !sessionId) return;
    const { a, b } = compareTarget(note, compare);
    if (!a) return;
    emitPageEvent("paddock:compare-laps", { sessionId, driverA: a, driverB: b, lap: note.lap, sameLap: compare.sameLap });
    document.getElementById(`telemetri-${sessionId}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function openReplay(note: DiaryNote) {
    if (!sessionId || note.lap == null) return;
    emitPageEvent("paddock:replay-seek", { sessionId, lap: note.lap, driverIds: note.driverIds });
    document.getElementById(`replay-${sessionId}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Links from search and driver pages point at "#not-<id>". The note may sit in a
  // hidden page/session tab, so open those tabs first, then scroll to the note.
  const [flashId, setFlashId] = useState<string | null>(null);
  const noteIds = notes.map((n) => n.id).join(",");
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    function reveal() {
      const m = /^#not-([\w-]+)$/.exec(window.location.hash);
      if (!m || !noteIds.split(",").includes(m[1])) return;
      const el = document.getElementById(`not-${m[1]}`);
      if (!el) return;
      // Outermost hidden tab panel first, so the inner tab's hash wins.
      const hiddenPanels: HTMLElement[] = [];
      for (let p = el.parentElement; p; p = p.parentElement) {
        if (p.getAttribute("role") === "tabpanel" && p.hidden) hiddenPanels.unshift(p);
      }
      for (const panel of hiddenPanels) {
        const tabId = panel.getAttribute("aria-labelledby");
        if (tabId) document.getElementById(tabId)?.click();
      }
      timer = setTimeout(() => {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.focus({ preventScroll: true });
        setFlashId(m[1]);
        timer = setTimeout(() => setFlashId(null), 2500);
      }, 50);
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => {
      window.removeEventListener("hashchange", reveal);
      clearTimeout(timer);
    };
  }, [noteIds]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();
  const byId = new Map(drivers.map((d) => [d.id, d]));

  return (
    <section aria-label={heading} className={`${paperSection} flex flex-col gap-4`}>
      <header className="flex items-baseline justify-between gap-3">
        <h3 className={handHeading}>{heading}</h3>
        <span className="font-mono text-[11px] uppercase tracking-widest text-ink/70">
          {notes.length ? `${notes.length} not` : "Henüz not yok"}
        </span>
      </header>

      {notes.length > 0 && (
        <ol className="flex flex-col gap-3">
          {notes.map((note) => (
            <li
              key={note.id}
              id={`not-${note.id}`}
              tabIndex={-1}
              className={`${paperCard} scroll-mt-32 p-4 transition-shadow focus:outline-none ${
                flashId === note.id ? "ring-2 ring-ink-red ring-offset-2 ring-offset-paper" : ""
              }`}
            >
              {editingId === note.id ? (
                <NoteEditor
                  drivers={drivers}
                  initialDoc={parseNoteBody(note.body)}
                  initialDriverIds={note.driverIds}
                  withLap={sessionId != null}
                  initialLap={note.lap}
                  initialRadio={note.radio}
                  submitLabel="Kaydet"
                  placeholderLabel="Notunu düzenle"
                  onCancel={() => setEditingId(null)}
                  onSubmit={async (body, driverIds, lap, radio) => {
                    const res = await updateNote({ id: note.id, body, driverIds, lap, radio });
                    if (!res.ok) return res.error;
                    setEditingId(null);
                    return null;
                  }}
                />
              ) : (
                <article className="flex flex-col gap-3">
                  <div className={noteProse}>
                    <NoteContent doc={parseNoteBody(note.body)} />
                  </div>
                  {note.radio && (
                    <RadioAttachment
                      radio={note.radio}
                      code={note.radio.driverId ? (byId.get(note.radio.driverId)?.code ?? null) : null}
                      lap={note.lap}
                    />
                  )}
                  {(note.lap != null || compare) && (
                    <div className="flex flex-wrap items-center gap-2 font-sans not-italic">
                      {note.lap != null && (
                        <span className="rounded-full border border-ink/25 px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-widest text-ink/80">
                          Tur {note.lap}
                        </span>
                      )}
                      {compare && (
                        <button
                          type="button"
                          className={`${inkGhostButton} border border-ink/20`}
                          onClick={() => openCompare(note)}
                        >
                          {note.lap != null ? `Tur ${note.lap} telemetrisini aç` : "Turları karşılaştır"}
                        </button>
                      )}
                      {compare?.sameLap && note.lap != null && (
                        <button
                          type="button"
                          className={`${inkGhostButton} border border-ink/20`}
                          onClick={() => openReplay(note)}
                        >
                          Tur {note.lap} replay&apos;de izle
                        </button>
                      )}
                    </div>
                  )}
                  {note.driverIds.length > 0 && (
                    <ul aria-label="Etiketlenen pilotlar" className="flex flex-wrap gap-1.5">
                      {note.driverIds.map((id) => {
                        const d = byId.get(id);
                        return d ? (
                          <li key={id}>
                            <DriverChip driver={d} />
                          </li>
                        ) : null;
                      })}
                    </ul>
                  )}
                  <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 pt-2">
                    <span className="font-mono text-[11px] text-ink/70">
                      {note.createdLabel}
                      {note.updatedLabel && ` · düzenlendi ${note.updatedLabel}`}
                    </span>
                    {confirmId === note.id ? (
                      <span className="flex items-center gap-1 font-sans text-sm">
                        <span className="text-ink-red">Silinsin mi?</span>
                        <button
                          type="button"
                          className={`${inkGhostButton} text-ink-red`}
                          disabled={deleting}
                          onClick={() =>
                            startDelete(async () => {
                              const res = await deleteNote({ id: note.id });
                              if (res.ok) {
                                setConfirmId(null);
                                setDeleteError(null);
                              } else setDeleteError(res.error);
                            })
                          }
                        >
                          {deleting ? "Siliniyor…" : "Evet, sil"}
                        </button>
                        <button type="button" className={inkGhostButton} onClick={() => setConfirmId(null)}>
                          Vazgeç
                        </button>
                      </span>
                    ) : (
                      <span className="flex gap-1">
                        <button
                          type="button"
                          className={inkGhostButton}
                          onClick={() => {
                            setEditingId(note.id);
                            setConfirmId(null);
                          }}
                        >
                          Düzenle
                        </button>
                        <button
                          type="button"
                          className={inkGhostButton}
                          onClick={() => {
                            setConfirmId(note.id);
                            setDeleteError(null);
                          }}
                        >
                          Sil
                        </button>
                      </span>
                    )}
                  </footer>
                  {confirmId === note.id && deleteError && (
                    <p role="alert" className="font-sans text-sm text-ink-red">
                      {deleteError}
                    </p>
                  )}
                </article>
              )}
            </li>
          ))}
        </ol>
      )}

      <div ref={newNoteRef} className={`${paperCard} p-4`}>
        {draft && (
          <p className="mb-2 flex items-center justify-between gap-2 font-sans text-xs not-italic text-ink/70">
            <span>
              {draft.radio
                ? "Telsiz kaydı nota iliştirildi. Üstüne kendi yorumunu yaz."
                : "Otomatik özet taslağı eklendi. Üstüne kendi yorumunu yaz."}
            </span>
            <button type="button" className={inkGhostButton} onClick={() => setDraft(null)}>
              {draft.radio ? "Vazgeç" : "Taslağı kaldır"}
            </button>
          </p>
        )}
        <NoteEditor
          key={draft?.key ?? 0}
          drivers={drivers}
          initialDoc={draft?.doc}
          initialDriverIds={draft?.driverIds}
          initialLap={draft?.lap ?? null}
          initialRadio={draft?.radio ?? null}
          resetOnSubmit
          autoFocus={draft != null}
          withLap={sessionId != null}
          submitLabel="Notu ekle"
          placeholderLabel={
            notes.length
              ? "Bir not daha ekle…"
              : sessionId
                ? "Bu seans hakkında ne düşündün?"
                : "Bu hafta hakkında ne düşünüyorsun?"
          }
          onSubmit={async (body, driverIds, lap, radio) => {
            const res = await createNote({ meetingId, sessionId, body, driverIds, lap, radio });
            if (res.ok) setDraft(null);
            return res.ok ? null : res.error;
          }}
        />
      </div>
    </section>
  );
}
