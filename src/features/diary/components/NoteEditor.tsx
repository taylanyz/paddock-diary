"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useId, useRef, useState } from "react";
import { detectDrivers } from "../lib/detect-drivers";
import { noteText, type NoteDoc } from "../lib/note-body";
import type { DiaryDriver, NoteRadio } from "../lib/types";
import { DriverChip } from "./DriverChip";
import { RadioAttachment } from "./RadioAttachment";
import { inkButton, inkGhostButton, noteProse, ruled } from "./styles";

type Props = {
  drivers: DiaryDriver[];
  initialDoc?: NoteDoc;
  initialDriverIds?: string[];
  /** show the optional "lap" field (session notes only) */
  withLap?: boolean;
  initialLap?: number | null;
  /** attached team radio clip; can be removed in the editor */
  initialRadio?: NoteRadio | null;
  /** clear the editor after a successful save (new notes); default: no initialDoc */
  resetOnSubmit?: boolean;
  /** focus the editor when it mounts (e.g. after a draft was put in) */
  autoFocus?: boolean;
  submitLabel: string;
  onSubmit: (
    body: string,
    driverIds: string[],
    lap: number | null,
    radio: NoteRadio | null,
  ) => Promise<string | null>;
  onCancel?: () => void;
  placeholderLabel: string;
};

export function NoteEditor({
  drivers,
  initialDoc,
  initialDriverIds = [],
  withLap = false,
  initialLap = null,
  initialRadio = null,
  resetOnSubmit,
  autoFocus = false,
  submitLabel,
  onSubmit,
  onCancel,
  placeholderLabel,
}: Props) {
  const labelId = useId();
  const lapId = useId();
  const [lap, setLap] = useState(initialLap == null ? "" : String(initialLap));
  const [selected, setSelected] = useState<string[]>(initialDriverIds);
  const [radio, setRadio] = useState<NoteRadio | null>(initialRadio);
  // Drivers the user removed by hand: auto-detection must not add them back.
  // Kept in a ref because the editor's onUpdate callback is created once.
  const dismissed = useRef<Set<string>>(new Set());
  const driversRef = useRef(drivers);
  useEffect(() => {
    driversRef.current = drivers;
  }, [drivers]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEmpty, setIsEmpty] = useState(!initialDoc || !noteText(initialDoc).trim());

  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [3] }, codeBlock: false, code: false })],
    content: initialDoc ?? "",
    immediatelyRender: false,
    autofocus: autoFocus ? "end" : false,
    editorProps: {
      attributes: {
        "aria-labelledby": labelId,
        "aria-multiline": "true",
        role: "textbox",
        class: "min-h-[112px] outline-none px-1",
      },
    },
    onUpdate: ({ editor }) => {
      const text = editor.getText();
      setIsEmpty(!text.trim());
      const found = detectDrivers(text, driversRef.current);
      setSelected((prev) => {
        const add = found.filter((id) => !prev.includes(id) && !dismissed.current.has(id));
        return add.length ? [...prev, ...add] : prev;
      });
    },
  });

  const active = useEditorState({
    editor,
    selector: ({ editor }) =>
      editor
        ? {
            bold: editor.isActive("bold"),
            italic: editor.isActive("italic"),
            bulletList: editor.isActive("bulletList"),
            blockquote: editor.isActive("blockquote"),
          }
        : null,
  });

  const byId = new Map(drivers.map((d) => [d.id, d]));
  const unselected = drivers.filter((d) => !selected.includes(d.id));

  function remove(id: string) {
    setSelected((s) => s.filter((x) => x !== id));
    dismissed.current.add(id);
  }

  function add(id: string) {
    if (!id) return;
    setSelected((s) => (s.includes(id) ? s : [...s, id]));
    dismissed.current.delete(id);
  }

  async function submit() {
    if (!editor || isEmpty) return;
    setPending(true);
    setError(null);
    const lapNo = withLap && lap.trim() ? Number(lap) : null;
    const err = await onSubmit(JSON.stringify(editor.getJSON()), selected, lapNo, radio);
    setPending(false);
    if (err) {
      setError(err);
      return;
    }
    if (resetOnSubmit ?? !initialDoc) {
      editor.commands.clearContent(true);
      setSelected([]);
      setLap("");
      setRadio(null);
      dismissed.current.clear();
    }
  }

  const tools = [
    { key: "bold", label: "Kalın", glyph: "K", run: () => editor?.chain().focus().toggleBold().run(), cls: "font-bold" },
    { key: "italic", label: "İtalik", glyph: "İ", run: () => editor?.chain().focus().toggleItalic().run(), cls: "font-serif italic" },
    { key: "bulletList", label: "Madde listesi", glyph: "•", run: () => editor?.chain().focus().toggleBulletList().run(), cls: "" },
    { key: "blockquote", label: "Alıntı", glyph: "❝", run: () => editor?.chain().focus().toggleBlockquote().run(), cls: "" },
  ] as const;

  return (
    <div className="flex flex-col gap-3">
      <span id={labelId} className="sr-only">
        {placeholderLabel}
      </span>
      <div role="toolbar" aria-label="Biçimlendirme" className="flex gap-1">
        {tools.map((t) => (
          <button
            key={t.key}
            type="button"
            aria-label={t.label}
            aria-pressed={active?.[t.key] ?? false}
            onClick={t.run}
            className={`${inkGhostButton} w-11 px-0 text-[16px] ${t.cls} aria-pressed:bg-ink/10 aria-pressed:text-ink`}
          >
            {t.glyph}
          </button>
        ))}
      </div>

      <div className={`relative rounded-lg ${ruled} ${noteProse}`}>
        {isEmpty && (
          <p aria-hidden className="pointer-events-none absolute left-1 top-0 text-ink/45">
            {placeholderLabel}
          </p>
        )}
        <EditorContent editor={editor} />
      </div>

      <div className="flex flex-wrap items-center gap-2 font-sans not-italic">
        <span className="font-mono text-[11px] uppercase tracking-widest text-ink/70">Pilotlar</span>
        {selected.map((id) => {
          const d = byId.get(id);
          return d ? <DriverChip key={id} driver={d} onRemove={() => remove(id)} /> : null;
        })}
        {unselected.length > 0 && (
          <label className="relative">
            <span className="sr-only">Pilot etiketi ekle</span>
            <select
              value=""
              onChange={(e) => add(e.target.value)}
              className="min-h-11 rounded-lg border border-dashed border-ink/30 bg-transparent px-3 text-sm text-ink/80 hover:border-ink/60 focus-visible:outline-2 focus-visible:outline-ink-red"
            >
              <option value="">+ Pilot ekle</option>
              {unselected.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.firstName} {d.lastName}
                </option>
              ))}
            </select>
          </label>
        )}
        {selected.length === 0 && (
          <span className="text-xs text-ink/60">Yazdıkça adı geçen pilotlar eklenir.</span>
        )}
      </div>

      {withLap && (
        <div className="flex flex-wrap items-center gap-2 font-sans not-italic">
          <label htmlFor={lapId} className="font-mono text-[11px] uppercase tracking-widest text-ink/70">
            Tur
          </label>
          <input
            id={lapId}
            type="number"
            inputMode="numeric"
            min={1}
            max={99}
            value={lap}
            onChange={(e) => setLap(e.target.value)}
            placeholder="—"
            className="min-h-11 w-20 rounded-lg border border-ink/30 bg-transparent px-3 font-mono text-sm text-ink focus-visible:outline-2 focus-visible:outline-ink-red"
          />
          <span className="text-xs text-ink/60">İsteğe bağlı. Turu karşılaştırırken bu tur açılır.</span>
        </div>
      )}

      {radio && (
        <RadioAttachment
          radio={radio}
          code={radio.driverId ? (byId.get(radio.driverId)?.code ?? null) : null}
          lap={withLap && lap.trim() ? Number(lap) : null}
          onRemove={() => setRadio(null)}
        />
      )}

      {error && (
        <p role="alert" className="font-sans text-sm not-italic text-ink-red">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        {onCancel && (
          <button type="button" onClick={onCancel} className={inkGhostButton} disabled={pending}>
            Vazgeç
          </button>
        )}
        <button type="button" onClick={submit} className={inkButton} disabled={pending || isEmpty}>
          {pending ? "Kaydediliyor…" : submitLabel}
        </button>
      </div>
    </div>
  );
}
