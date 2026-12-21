"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { onPageEvent, type ReplaySeekDetail } from "@/lib/page-events";
import type { TrackOutline } from "@/features/track-map/types";
import {
  decodeInt16,
  formatClock,
  formatGap,
  isOutAt,
  lapAt,
  positionAt,
  recentMessages,
  standingsAt,
  trackAspect,
  trackTransform,
  type ReplayData,
  type ReplayMessageKind,
  type ReplayStatusKind,
} from "./lib/replay";
import { RadioFeed, RadioMarkers, useRadioClips, type TimedClip } from "./TeamRadio";

export interface ReplayPlayerProps {
  sessionId: string;
  outline: TrackOutline;
  /** true when a replay is already stored for this session */
  built: boolean;
}

type Load =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "building" }
  | { state: "error"; message: string }
  | { state: "ready"; data: ReplayData };

type Seek = { lap: number; driverIds: string[] };

/**
 * Race replay: loads the stored replay (or builds it on request), then plays
 * it on a canvas with a running order, timeline and race control ticker.
 */
export function ReplayPlayer({ sessionId, outline, built }: ReplayPlayerProps) {
  const [load, setLoad] = useState<Load>(built ? { state: "loading" } : { state: "idle" });
  const [pending, setPending] = useState<Seek | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!built) return;
    let alive = true;
    fetch(`/api/replay?session=${encodeURIComponent(sessionId)}`)
      .then(async (r) => {
        const body = (await r.json()) as { ok: boolean; data?: ReplayData };
        if (!alive) return;
        setLoad(body.ok && body.data ? { state: "ready", data: body.data } : { state: "idle" });
      })
      .catch(() => alive && setLoad({ state: "error", message: "Replay verisi yüklenemedi. Sayfayı yenileyip tekrar dene." }));
    return () => {
      alive = false;
    };
  }, [built, sessionId]);

  // A note asked for a lap before the replay was loaded: remember it for the player.
  useEffect(() => {
    if (load.state === "ready") return;
    return onPageEvent("paddock:replay-seek", (d) => {
      if (d.sessionId !== sessionId) return;
      setPending({ lap: d.lap, driverIds: d.driverIds });
      rootRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [load.state, sessionId]);

  async function build() {
    setLoad({ state: "building" });
    try {
      const r = await fetch(`/api/replay?session=${encodeURIComponent(sessionId)}`, { method: "POST" });
      const body = (await r.json()) as { ok: boolean; data?: ReplayData; error?: string };
      if (body.ok && body.data) setLoad({ state: "ready", data: body.data });
      else
        setLoad({
          state: "error",
          message:
            body.error === "upstream"
              ? "OpenF1'e ulaşılamadı ya da istek sınırına takıldı. Biraz bekleyip tekrar dene."
              : "Bu seans için replay hazırlanamadı.",
        });
    } catch {
      setLoad({ state: "error", message: "Bağlantı kesildi. Tekrar dene." });
    }
  }

  return (
    <div ref={rootRef} className="scroll-mt-24">
      {load.state === "ready" ? (
        <Player sessionId={sessionId} outline={outline} data={load.data} initialSeek={pending} />
      ) : load.state === "loading" ? (
        <div className="h-[520px] animate-pulse rounded-lg bg-raised/50" aria-busy="true" aria-label="Replay yükleniyor" />
      ) : (
        <div className="flex flex-col items-start gap-4 rounded-lg border border-dashed border-subtle p-8" aria-live="polite">
          {load.state === "building" ? (
            <>
              <p className="font-display text-2xl font-bold uppercase">Replay hazırlanıyor…</p>
              <p className="max-w-prose text-sm text-muted">
                Her araç için konum verisi OpenF1&apos;den tek tek çekiliyor. Yaklaşık bir dakika sürer; bu yarış için
                yalnızca bir kez yapılır.
              </p>
              <div className="h-1 w-64 overflow-hidden rounded bg-raised">
                <div className="h-full w-1/3 animate-pulse bg-teal" />
              </div>
            </>
          ) : (
            <>
              <p className="max-w-prose text-sm text-muted">
                {load.state === "error"
                  ? load.message
                  : "Bu yarışın replay verisi henüz indirilmedi. İndirince bütün araçlar pistte tur tur hareket eder; veri bir kez çekilip saklanır (~2 MB)."}
              </p>
              <Button onClick={build}>{load.state === "error" ? "Tekrar dene" : "Replay verisini indir"}</Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ───────────── Player ───────────── */

const SPEEDS = [1, 2, 4, 8, 16, 32];
const PADDING = 28;
const MAX_HEIGHT = 620;
/** Canvas has no CSS variables: same values as the tokens in globals.css. */
const COLORS = {
  track: "#2a2e37",
  trackEdge: "#3a3f4a",
  base: "#0b0c0f",
  text: "#f4f2ee",
  status: { SC: "#ffb020", VSC: "#f5e663", RED: "#ff5a4f" } satisfies Record<ReplayStatusKind, string>,
};
const STATUS_LABEL: Record<ReplayStatusKind, string> = { SC: "Güvenlik aracı", VSC: "Sanal güvenlik aracı", RED: "Kırmızı bayrak" };
const MESSAGE_STYLE: Record<ReplayMessageKind, { label: string; color: string }> = {
  SC: { label: "SC", color: "var(--event-sc)" },
  VSC: { label: "VSC", color: "var(--event-vsc)" },
  RED: { label: "Kırmızı", color: "var(--event-red-flag)" },
  FLAG: { label: "Bayrak", color: "var(--accent-teal)" },
  PENALTY: { label: "Ceza", color: "var(--event-penalty)" },
  INFO: { label: "Bilgi", color: "var(--event-dnf)" },
};

function Player({
  sessionId,
  outline,
  data,
  initialSeek,
}: {
  sessionId: string;
  outline: TrackOutline;
  data: ReplayData;
  initialSeek: Seek | null;
}) {
  const xy = useMemo(() => data.drivers.map((d) => decodeInt16(d.xy)), [data]);
  const totalLaps = data.leaderLaps.length;
  const start = Math.max(0, (data.leaderLaps[0] ?? 0) - 10_000);
  const lapTime = useCallback(
    (lap: number) => Math.max(0, data.leaderLaps[Math.min(totalLaps, Math.max(1, lap)) - 1] ?? 0),
    [data.leaderLaps, totalLaps],
  );
  const numbersFor = useCallback(
    (driverIds: string[]) => data.drivers.filter((d) => d.driverId && driverIds.includes(d.driverId)).map((d) => d.number),
    [data.drivers],
  );

  const initialTime = initialSeek ? lapTime(initialSeek.lap) : start;
  const timeRef = useRef(initialTime);
  const [time, setTime] = useState(initialTime);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(8);
  const [selected, setSelected] = useState<number[]>(() => (initialSeek ? numbersFor(initialSeek.driverIds) : []));
  const radio = useRadioClips(sessionId, data.t0);

  const rootRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(0);
  const aspect = useMemo(() => trackAspect(outline.points, outline.rotation), [outline]);
  const height = Math.round(Math.min(width * aspect, MAX_HEIGHT));

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const toScreen = useMemo(
    () => (width ? trackTransform(outline.points, outline.rotation, width, height, PADDING) : null),
    [outline, width, height],
  );
  const trackScreen = useMemo(() => (toScreen ? outline.points.map(([x, y]) => toScreen(x, y)) : []), [outline, toScreen]);

  const seek = useCallback(
    (t: number) => {
      const v = Math.max(0, Math.min(data.duration, t));
      timeRef.current = v;
      setTime(v);
    },
    [data.duration],
  );

  // Notes ask for a lap with a page event.
  useEffect(
    () =>
      onPageEvent("paddock:replay-seek", (d: ReplaySeekDetail) => {
        if (d.sessionId !== sessionId) return;
        setPlaying(false);
        seek(lapTime(d.lap));
        setSelected(numbersFor(d.driverIds));
        rootRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }),
    [sessionId, seek, lapTime, numbersFor],
  );

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !toScreen || !width) return;
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const t = timeRef.current;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // Track, tinted while a safety car or red flag is out.
    const status = data.status.find((s) => s.from <= t && t <= s.to);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    trackScreen.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.strokeStyle = COLORS.track;
    ctx.lineWidth = 12;
    ctx.stroke();
    ctx.strokeStyle = status ? COLORS.status[status.kind] : COLORS.trackEdge;
    ctx.globalAlpha = status ? 0.55 : 1;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Cars, last place first so the leader is drawn on top.
    const order = standingsAt(data.drivers, t);
    const font = getComputedStyle(canvas).fontFamily;
    const labelled = new Set(selected.length ? selected : order.slice(0, 3).map((s) => data.drivers[s.index].number));
    for (let k = order.length - 1; k >= 0; k--) {
      const i = order[k].index;
      const d = data.drivers[i];
      const p = positionAt(xy[i], data, t);
      if (!p) continue;
      const [sx, sy] = toScreen(p[0], p[1]);
      const on = selected.includes(d.number);
      const dim = selected.length > 0 && !on;
      ctx.globalAlpha = dim ? 0.45 : 1;
      ctx.beginPath();
      ctx.arc(sx, sy, on ? 8 : 6, 0, Math.PI * 2);
      ctx.fillStyle = d.color;
      ctx.fill();
      ctx.lineWidth = on ? 2.5 : 1.5;
      ctx.strokeStyle = on ? COLORS.text : COLORS.base;
      ctx.stroke();
      if (labelled.has(d.number)) {
        ctx.font = `600 11px ${font}`;
        ctx.lineWidth = 3;
        ctx.strokeStyle = COLORS.base;
        ctx.strokeText(d.code, sx + 10, sy - 8);
        ctx.fillStyle = COLORS.text;
        ctx.fillText(d.code, sx + 10, sy - 8);
      }
    }
    ctx.globalAlpha = 1;
  }, [data, xy, toScreen, trackScreen, width, height, selected]);

  // Redraw on seek, resize and selection; the loop below draws while playing.
  useEffect(() => {
    if (!playing) draw();
  }, [draw, playing, time]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    let lastUi = 0;
    const tick = (now: number) => {
      const dt = Math.min(250, now - last);
      last = now;
      let t = timeRef.current + dt * speed;
      const end = t >= data.duration;
      if (end) t = data.duration;
      timeRef.current = t;
      draw();
      if (end || now - lastUi > 100) {
        lastUi = now;
        setTime(t);
      }
      if (end) setPlaying(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, draw, data.duration]);

  function togglePlay() {
    if (!playing && timeRef.current >= data.duration) seek(start);
    setPlaying((p) => !p);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "BUTTON") return;
    if (e.key === " ") {
      e.preventDefault();
      togglePlay();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const step = (e.shiftKey ? 60_000 : 10_000) * (e.key === "ArrowLeft" ? -1 : 1);
      seek(timeRef.current + step);
    }
  }

  const lap = lapAt(data.leaderLaps, time);
  const sinceStart = time - (data.leaderLaps[0] ?? 0);
  const standings = standingsAt(data.drivers, time);
  const leaderIndex = standings[0]?.index;
  const status = data.status.find((s) => s.from <= time && time <= s.to);
  const messages = recentMessages(data.messages, time, 3);
  const pct = (t: number) => `${(t / data.duration) * 100}%`;

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      onKeyDown={onKeyDown}
      aria-label="Yarış tekrarı. Boşluk: oynat/duraklat, oklar: 10 saniye, Shift+ok: 1 dakika."
      className="grid scroll-mt-24 gap-5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber lg:grid-cols-12"
    >
      <div className="flex min-w-0 flex-col gap-4 lg:col-span-8">
        <div className="flex items-center justify-between gap-4">
          <p className="font-display text-3xl font-extrabold uppercase leading-none">
            {lap === 0 ? "Start öncesi" : `Tur ${Math.min(lap, totalLaps)}`}
            <span className="text-muted">/{totalLaps}</span>
          </p>
          <div className="flex items-center gap-3">
            {status && (
              <span
                className="rounded px-2 py-1 font-mono text-[11px] font-medium uppercase tracking-widest text-[var(--bg-base)]"
                style={{ background: COLORS.status[status.kind] }}
              >
                {STATUS_LABEL[status.kind]}
              </span>
            )}
            <p className="font-mono text-lg tabular-nums text-amber" aria-label="Yarışın başından beri geçen süre">
              {sinceStart < 0 ? `−${formatClock(-sinceStart)}` : formatClock(sinceStart)}
            </p>
          </div>
        </div>

        <div ref={boxRef} className="relative rounded-lg bg-[var(--bg-base)]" style={{ height: height || 400 }}>
          <canvas
            ref={canvasRef}
            className="block font-mono"
            style={{ width: width || "100%", height: height || 400 }}
            role="img"
            aria-label={`Pist üzerinde araçlar, tur ${Math.max(1, Math.min(lap, totalLaps))}. Sıralama yandaki listede.`}
          />
        </div>

        <Timeline
          data={data}
          time={time}
          pct={pct}
          onSeek={(t) => seek(t)}
          radio={radio.state === "ready" ? radio.clips : []}
          selected={selected}
        />

        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={togglePlay} aria-label={playing ? "Duraklat" : "Oynat"} className="min-w-28">
            {playing ? "❚❚ Duraklat" : "▶ Oynat"}
          </Button>
          <Button variant="secondary" onClick={() => seek(timeRef.current - 10_000)} aria-label="10 saniye geri">
            −10 sn
          </Button>
          <Button variant="secondary" onClick={() => seek(timeRef.current + 10_000)} aria-label="10 saniye ileri">
            +10 sn
          </Button>
          <div role="group" aria-label="Oynatma hızı" className="flex gap-1 rounded-lg border border-subtle bg-surface p-1">
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={speed === s}
                onClick={() => setSpeed(s)}
                className={`min-h-10 min-w-11 rounded-md px-2 font-mono text-sm focus-visible:outline-2 focus-visible:outline-amber ${
                  speed === s ? "bg-raised text-amber" : "text-muted hover:text-primary"
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
          <label className="ml-auto flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted">
            Tura git
            <select
              aria-label="Tura git"
              value={Math.max(1, Math.min(lap, totalLaps))}
              onChange={(e) => seek(lapTime(Number(e.target.value)))}
              className="min-h-11 rounded-md border border-subtle bg-surface px-3 text-sm text-primary"
            >
              {data.leaderLaps.map((_, i) => (
                <option key={i} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          </label>
        </div>

        <section aria-label="Yarış kontrol mesajları" className="rounded-lg border border-subtle">
          {messages.length ? (
            <ul className="divide-y divide-subtle">
              {messages.map((m) => (
                <li key={`${m.t}-${m.text}`} className="flex items-baseline gap-3 px-4 py-2.5 text-sm">
                  <span className="w-16 shrink-0 font-mono text-[11px] uppercase tracking-widest" style={{ color: MESSAGE_STYLE[m.kind].color }}>
                    {MESSAGE_STYLE[m.kind].label}
                  </span>
                  <span className="shrink-0 font-mono text-xs tabular-nums text-muted">Tur {Math.max(1, lapAt(data.leaderLaps, m.t))}</span>
                  <span lang="en" className="min-w-0 truncate">
                    {m.text}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-3 text-sm text-muted">Henüz yarış kontrol mesajı yok.</p>
          )}
        </section>

        <RadioFeed
          sessionId={sessionId}
          load={radio}
          data={data}
          time={time}
          selected={selected}
          replayPlaying={playing}
          speed={speed}
          onSeek={seek}
        />
      </div>

      <aside className="lg:col-span-4" aria-label="Sıralama">
        <div className="mb-2 flex items-baseline justify-between">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">Sıralama</p>
          {selected.length > 0 && (
            <button type="button" onClick={() => setSelected([])} className="min-h-11 font-mono text-[11px] uppercase tracking-widest text-muted hover:text-primary">
              Seçimi temizle
            </button>
          )}
        </div>
        <ol className="divide-y divide-subtle overflow-hidden rounded-lg border border-subtle">
          {standings.map((s, k) => {
            const d = data.drivers[s.index];
            const on = selected.includes(d.number);
            // No position (garage) or no laps started for a while (retired; it keeps its last gap).
            const started = time > (data.leaderLaps[0] ?? 0);
            const out = started && (!positionAt(xy[s.index], data, time) || isOutAt(d.laps, data.leaderLaps, time));
            const gapText = out ? "pit / dışarıda" : s.index === leaderIndex ? "Lider" : formatGap(s.gap);
            return (
              <li key={d.number}>
                <button
                  type="button"
                  aria-pressed={on}
                  aria-label={`${s.position ?? k + 1}. ${d.name}, ${d.team}${gapText ? `, ${gapText}` : ""}`}
                  onClick={() => setSelected((sel) => (on ? sel.filter((n) => n !== d.number) : [...sel, d.number]))}
                  className={`flex min-h-9 w-full items-center gap-3 px-3 text-left text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber ${
                    on ? "bg-raised" : "hover:bg-raised/60"
                  } ${out ? "opacity-50" : ""}`}
                >
                  <span className="w-6 font-mono tabular-nums text-muted">{s.position ?? k + 1}</span>
                  <span aria-hidden className="h-4 w-1 rounded-full" style={{ background: d.color }} />
                  <span lang="en" className="w-11 font-mono font-medium">
                    {d.code}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-xs text-muted">{d.team}</span>
                  <span className="font-mono text-xs tabular-nums text-amber">
                    {gapText}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="mt-2 text-xs text-muted">Pilotlara tıklayıp pistte vurgulayabilirsin.</p>
      </aside>
    </div>
  );
}

function Timeline({
  data,
  time,
  pct,
  onSeek,
  radio,
  selected,
}: {
  data: ReplayData;
  time: number;
  pct: (t: number) => string;
  onSeek: (t: number) => void;
  radio: TimedClip[];
  selected: number[];
}) {
  const kinds = [...new Set(data.status.map((s) => s.kind))];
  return (
    <div>
      <div className="relative h-11">
        <div className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 overflow-hidden rounded-full bg-raised">
          {data.status.map((s) => (
            <span
              key={`${s.kind}-${s.from}`}
              aria-hidden
              className="absolute inset-y-0"
              style={{ left: pct(s.from), width: `max(2px, ${pct(s.to - s.from)})`, background: COLORS.status[s.kind] }}
            />
          ))}
          <span aria-hidden className="absolute inset-y-0 left-0 bg-teal/40" style={{ width: pct(time) }} />
        </div>
        <input
          type="range"
          min={0}
          max={data.duration}
          step={1000}
          value={Math.round(time)}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Zaman çubuğu"
          aria-valuetext={`Tur ${Math.max(1, lapAt(data.leaderLaps, time))}`}
          className="absolute inset-0 w-full cursor-pointer accent-[var(--accent-amber)] opacity-80"
        />
        {radio.length > 0 && <RadioMarkers clips={radio} duration={data.duration} selected={selected} />}
      </div>
      {(kinds.length > 0 || radio.length > 0) && (
        <ul className="mt-1 flex gap-4 font-mono text-[11px] uppercase tracking-widest text-muted">
          {kinds.map((k) => (
            <li key={k} className="flex items-center gap-1.5">
              <span aria-hidden className="h-2 w-3 rounded-sm" style={{ background: COLORS.status[k] }} />
              {STATUS_LABEL[k]}
            </li>
          ))}
          {radio.length > 0 && (
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="h-2 w-[3px] rounded-sm bg-primary" />
              Telsiz kaydı
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
