"use client";

import { useEffect } from "react";
import { stopRadio, toggleRadio, usePlayingRadio } from "@/lib/radio-player";
import type { NoteRadio } from "../lib/types";
import { inkGhostButton } from "./styles";

const timeFmt = new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

type Props = {
  radio: NoteRadio;
  /** driver code (e.g. "VER") when known */
  code: string | null;
  lap: number | null;
  /** shown while editing: removes the clip from the note */
  onRemove?: () => void;
};

/** Attached team radio clip on a note card: play/stop, driver code, lap. */
export function RadioAttachment({ radio, code, lap, onRemove }: Props) {
  const current = usePlayingRadio();
  const on = current === radio.url;
  const who = code ?? "Pilot";

  // Stop the clip if its note leaves the page (deleted, editor closed).
  useEffect(
    () => () => stopRadio(radio.url),
    [radio.url],
  );

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-ink/20 bg-paper/60 px-2 py-1 font-sans not-italic">
      <button
        type="button"
        onClick={() => toggleRadio(radio.url)}
        aria-pressed={on}
        aria-label={on ? `${who} telsiz kaydını durdur` : `${who} telsiz kaydını dinle`}
        className={`${inkGhostButton} w-11 px-0 text-base aria-pressed:bg-ink aria-pressed:text-paper-card`}
      >
        <span aria-hidden>{on ? "■" : "▶"}</span>
      </button>
      <span className="font-mono text-[11px] uppercase tracking-widest text-ink/70">Telsiz</span>
      <span lang="en" className="font-mono text-sm font-medium text-ink">
        {who}
      </span>
      {lap != null && <span className="font-mono text-xs text-ink/80">Tur {lap}</span>}
      <span className="font-mono text-xs tabular-nums text-ink/70">{timeFmt.format(new Date(radio.at))}</span>
      {on && (
        <span className="text-xs text-ink-red" aria-live="polite">
          çalıyor…
        </span>
      )}
      {onRemove && (
        <button type="button" onClick={onRemove} className={`${inkGhostButton} ml-auto`}>
          Kaydı kaldır
        </button>
      )}
    </div>
  );
}
