"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { emitPageEvent } from "@/lib/page-events";
import { playRadio, stopRadio, toggleRadio, usePlayingRadio } from "@/lib/radio-player";
import { clipLap, clipsBetween, clipsUpTo, filterByNumbers, type RadioClip } from "@/features/team-radio/lib/radio";
import { formatClock, type ReplayData } from "./lib/replay";

/** A clip with its replay time (ms from `ReplayData.t0`). */
export type TimedClip = RadioClip & { t: number };

export type RadioLoad = { state: "loading" } | { state: "error"; retry?: () => void } | { state: "ready"; clips: TimedClip[] };

const LIST_SIZE = 5;

/** Loads a session's team radio once and converts clip times with `t0`. */
export function useRadioClips(sessionId: string, t0: number): RadioLoad {
  const [load, setLoad] = useState<RadioLoad>({ state: "loading" });
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let alive = true;
    fetch(`/api/radio?session=${encodeURIComponent(sessionId)}`)
      .then(async (r) => {
        const body = (await r.json()) as { ok: boolean; clips?: RadioClip[] };
        if (!alive) return;
        setLoad(
          body.ok && body.clips
            ? { state: "ready", clips: body.clips.map((c) => ({ ...c, t: c.at - t0 })) }
            : { state: "error" },
        );
      })
      .catch(() => alive && setLoad({ state: "error" }));
    return () => {
      alive = false;
    };
  }, [sessionId, t0, retry]);
  return load.state === "error" ? { state: "error", retry: () => { setLoad({ state: "loading" }); setRetry((n) => n + 1); } } : load;
}

/** Small team-coloured ticks under the timeline bar (the list below is the accessible way in). */
export function RadioMarkers({ clips, duration, selected }: { clips: TimedClip[]; duration: number; selected: number[] }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-2">
      {clips.map((c) => {
        const dim = selected.length > 0 && !selected.includes(c.number);
        const x = Math.max(0, Math.min(1, c.t / duration)) * 100;
        return (
          <span
            key={`${c.at}-${c.number}`}
            className="absolute top-0 h-2 w-[3px] -translate-x-1/2 rounded-sm"
            style={{ left: `${x}%`, background: c.color, opacity: dim ? 0.25 : 0.9 }}
          />
        );
      })}
    </div>
  );
}

/**
 * "Telsiz" list: the last few clips at or before the replay time (only the
 * selected drivers when some are selected). One shared <audio>; playing a clip
 * moves the replay there. Optional auto-play while the replay runs at 1x.
 */
export function RadioFeed({
  sessionId,
  load,
  data,
  time,
  selected,
  replayPlaying,
  speed,
  onSeek,
}: {
  sessionId: string;
  load: RadioLoad;
  data: ReplayData;
  time: number;
  selected: number[];
  replayPlaying: boolean;
  speed: number;
  onSeek: (t: number) => void;
}) {
  const current = usePlayingRadio();
  const [auto, setAuto] = useState(false);
  const autoId = useId();
  const prevTime = useRef(time);

  const all = useMemo(() => (load.state === "ready" ? load.clips : []), [load]);
  // Drivers picked in this list win over the replay's selection.
  const [picked, setPicked] = useState<number[]>([]);
  const [whole, setWhole] = useState(false);
  const wholeId = useId();
  const filter = picked.length ? picked : selected;
  const clips = filterByNumbers(all, filter);
  // At the very end show everything, including post-race radio after the window.
  const listTime = time >= data.duration ? Infinity : time;
  const shown = whole ? clips : clipsUpTo(clips, listTime, LIST_SIZE);
  const speakers = useMemo(() => {
    const m = new Map<number, { number: number; code: string; name: string; color: string; count: number }>();
    for (const c of all) {
      const e = m.get(c.number) ?? { number: c.number, code: c.code, name: c.name, color: c.color, count: 0 };
      e.count++;
      m.set(c.number, e);
    }
    return [...m.values()].sort((a, b) => b.count - a.count || a.code.localeCompare(b.code));
  }, [all]);
  const togglePick = (n: number) => setPicked((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p, n]));

  // Stop a replay clip when the player leaves the page.
  useEffect(() => () => all.forEach((c) => stopRadio(c.url)), [all]);

  // Auto-play clips the replay passes, only at 1x and only when asked for.
  useEffect(() => {
    const prev = prevTime.current;
    prevTime.current = time;
    if (!auto || !replayPlaying || speed !== 1) return;
    const dt = time - prev;
    if (dt <= 0 || dt > 1500) return; // a seek, not playback
    const passed = clipsBetween(clips, prev, time);
    const last = passed[passed.length - 1];
    if (!last || current === last.url) return;
    playRadio(last.url);
  }, [time, auto, replayPlaying, speed, clips, current]);

  function addToNote(c: TimedClip) {
    const lap = clipLap(data.leaderLaps, c.t);
    emitPageEvent("paddock:note-draft", {
      sessionId,
      doc: { type: "doc", content: [{ type: "paragraph" }] },
      driverIds: c.driverId ? [c.driverId] : [],
      lap: lap >= 1 ? lap : null,
      radio: { url: c.url, at: new Date(c.at).toISOString(), driverId: c.driverId },
    });
  }

  const start = data.leaderLaps[0] ?? 0;

  return (
    <section aria-labelledby={`${autoId}-h`} className="rounded-lg border border-subtle">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-subtle px-4 py-1">
        <h4 id={`${autoId}-h`} className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">
          Telsiz
          {load.state === "ready" && (
            <span className="ml-2 text-muted">
              {filter.length ? `${clips.length}/${all.length}` : all.length} kayıt
            </span>
          )}
        </h4>
        <label htmlFor={autoId} className="flex min-h-11 cursor-pointer items-center gap-2 text-xs text-muted">
          <input
            id={autoId}
            type="checkbox"
            checked={auto}
            onChange={(e) => setAuto(e.target.checked)}
            className="h-4 w-4 accent-[var(--accent-amber)]"
          />
          1x oynatırken kayıtları otomatik çal
        </label>
      </div>

      {speakers.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 border-b border-subtle px-4 py-2">
          <span id={`${autoId}-p`} className="font-mono text-[11px] uppercase tracking-widest text-muted">
            Pilot
          </span>
          <ul aria-labelledby={`${autoId}-p`} className="flex flex-wrap gap-1.5">
            <li>
              <button
                type="button"
                onClick={() => setPicked([])}
                aria-pressed={picked.length === 0}
                className="min-h-11 rounded-full border border-subtle px-3 font-mono text-xs text-muted hover:bg-raised aria-pressed:border-amber aria-pressed:text-amber focus-visible:outline-2 focus-visible:outline-amber"
              >
                Tümü
              </button>
            </li>
            {speakers.map((d) => (
              <li key={d.number}>
                <button
                  type="button"
                  onClick={() => togglePick(d.number)}
                  aria-pressed={picked.includes(d.number)}
                  aria-label={`${d.name}, ${d.count} kayıt`}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-subtle px-3 font-mono text-xs text-primary hover:bg-raised aria-pressed:border-amber aria-pressed:bg-raised focus-visible:outline-2 focus-visible:outline-amber"
                >
                  <span aria-hidden className="h-3 w-1 rounded-full" style={{ background: d.color }} />
                  <span lang="en">{d.code}</span>
                  <span className="text-muted">{d.count}</span>
                </button>
              </li>
            ))}
          </ul>
          <label htmlFor={wholeId} className="ml-auto flex min-h-11 cursor-pointer items-center gap-2 text-xs text-muted">
            <input
              id={wholeId}
              type="checkbox"
              checked={whole}
              onChange={(e) => setWhole(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent-amber)]"
            />
            Yarışın tamamını göster
          </label>
        </div>
      )}

      {load.state === "loading" ? (
        <p className="px-4 py-3 text-sm text-muted" aria-busy="true">
          Telsiz kayıtları yükleniyor…
        </p>
      ) : load.state === "error" ? (
        <p className="flex items-center gap-3 px-4 py-3 text-sm text-muted">
          Telsiz kayıtları yüklenemedi.
          {load.retry && (
            <button
              type="button"
              onClick={load.retry}
              className="min-h-11 rounded-md border border-subtle px-3 text-primary hover:bg-raised focus-visible:outline-2 focus-visible:outline-amber"
            >
              Tekrar dene
            </button>
          )}
        </p>
      ) : all.length === 0 ? (
        <p className="px-4 py-3 text-sm text-muted">Bu seans için telsiz kaydı yok.</p>
      ) : shown.length === 0 ? (
        <p className="px-4 py-3 text-sm text-muted">
          {filter.length ? "Seçili pilotların bu ana kadar telsiz kaydı yok." : "Bu ana kadar telsiz kaydı yok."}
        </p>
      ) : (
        <ul className={`divide-y divide-subtle ${whole ? "max-h-96 overflow-y-auto" : ""}`}>
          {shown.map((c) => {
            const lap = clipLap(data.leaderLaps, c.t);
            const lapText = lap >= 1 ? `Tur ${lap}` : "Start öncesi";
            const since = c.t - start;
            const on = current === c.url;
            return (
              <li key={`${c.at}-${c.number}`} className={`flex items-center gap-3 px-2 py-1 text-sm ${on ? "bg-raised" : ""}`}>
                <button
                  type="button"
                  onClick={() => {
                    if (!on) onSeek(c.t);
                    toggleRadio(c.url);
                  }}
                  aria-pressed={on}
                  aria-label={on ? `${c.name} telsiz kaydını durdur` : `${c.name} telsiz kaydını dinle, ${lapText}`}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md border focus-visible:outline-2 focus-visible:outline-amber ${
                    on ? "border-amber text-amber" : "border-subtle text-primary hover:bg-raised"
                  }`}
                >
                  <span aria-hidden>{on ? "■" : "▶"}</span>
                </button>
                <span aria-hidden className="h-4 w-1 shrink-0 rounded-full" style={{ background: c.color }} />
                <span lang="en" className="w-11 shrink-0 font-mono font-medium">
                  {c.code}
                </span>
                <span className="shrink-0 font-mono text-xs tabular-nums text-muted">{lapText}</span>
                <span className="shrink-0 font-mono text-xs tabular-nums text-muted">
                  {since < 0 ? `−${formatClock(-since)}` : formatClock(since)}
                </span>
                {on && (
                  <span className="text-xs text-amber" aria-live="polite">
                    çalıyor…
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => addToNote(c)}
                  aria-label={`${c.code} telsiz kaydını yeni bir nota ekle`}
                  className="ml-auto min-h-11 shrink-0 rounded-md px-3 font-mono text-[11px] uppercase tracking-widest text-muted hover:bg-raised hover:text-primary focus-visible:outline-2 focus-visible:outline-amber"
                >
                  Nota ekle
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
