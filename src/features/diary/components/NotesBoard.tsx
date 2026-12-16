"use client";

import { useState, useTransition } from "react";
import { createNote, deleteNote, updateNote } from "../actions";
import { parseNoteBody } from "../lib/note-body";
import type { DiaryDriver, DiaryNote } from "../lib/types";
import { DriverChip } from "./DriverChip";
import { NoteContent } from "./NoteContent";
import { NoteEditor } from "./NoteEditor";
import { handHeading, inkGhostButton, noteProse, paperCard, paperSection } from "./styles";

type Props = {
  meetingId: string;
  sessionId: string | null;
  heading: string;
  notes: DiaryNote[];
  drivers: DiaryDriver[];
};

export function NotesBoard({ meetingId, sessionId, heading, notes, drivers }: Props) {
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
            <li key={note.id} className={`${paperCard} p-4`}>
              {editingId === note.id ? (
                <NoteEditor
                  drivers={drivers}
                  initialDoc={parseNoteBody(note.body)}
                  initialDriverIds={note.driverIds}
                  submitLabel="Kaydet"
                  placeholderLabel="Notunu düzenle"
                  onCancel={() => setEditingId(null)}
                  onSubmit={async (body, driverIds) => {
                    const res = await updateNote({ id: note.id, body, driverIds });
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

      <div className={`${paperCard} p-4`}>
        <NoteEditor
          drivers={drivers}
          submitLabel="Notu ekle"
          placeholderLabel={
            notes.length
              ? "Bir not daha ekle…"
              : sessionId
                ? "Bu seans hakkında ne düşündün?"
                : "Bu hafta hakkında ne düşünüyorsun?"
          }
          onSubmit={async (body, driverIds) => {
            const res = await createNote({ meetingId, sessionId, body, driverIds });
            return res.ok ? null : res.error;
          }}
        />
      </div>
    </section>
  );
}
