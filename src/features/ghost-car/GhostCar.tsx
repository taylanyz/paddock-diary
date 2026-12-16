"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/ui";
import { trackAspect, trackTransform } from "@/features/replay/lib/replay";
import { isSlowLap, type LapInfo } from "@/features/telemetry/lib/trace";
import type { TrackOutline } from "@/features/track-map/types";
import { buildGhostLap, deltaAt, formatDelta, formatLapClock, positionAt, type GhostLap } from "./lib/ghost";
import type { GhostLapResult } from "./server";

export type GhostDriver = { id: string; code: string; name: string; team: string; color: string };

type Side = { driverId: string; lap: number | null };
type Load = { state: "idle" | "loading" } | { state: "done"; result: GhostLapResult } | { state: "failed" };

const ERRORS: Record<string, string> = {
  "no-session": "Seans bulunamadı.",
  "no-openf1": "Bu seans OpenF1 ile eşleşmemiş.",
  "no-driver": "Pilotun bu seanstaki araç numarası bulunamadı.",
  "no-laps": "Bu pilotun zamanlı turu yok.",
  "no-lap": "Bu tur zamanlı değil. Listeden başka bir tur seç.",
  "no-data": "Bu tur için konum verisi yok.",
};

const SPEEDS = [0.25, 0.5, 1, 2, 4] as const;
const PADDING = 24;
const MAX_HEIGHT = 520;
/** Canvas has no CSS variables: same values as the tokens in globals.css. */
const COLORS = { track: "#2a2e37", trackEdge: "#3a3f4a", base: "#0b0c0f", text: "#f4f2ee" };

// Past sessions never change: keep responses for the whole visit.
const memo = new Map<string, Promise<GhostLapResult>>();
function fetchLap(sessionId: string, side: Side): Promise<GhostLapResult> {
  const q = new URLSearchParams({ session: sessionId, driver: side.driverId });
  if (side.lap != null) q.set("lap", String(side.lap));
  const url = `/api/ghost?${q}`;
  let p = memo.get(url);
  if (!p) {
    p = fetch(url).then(async (res) => {
      const body = (await res.json()) as GhostLapResult | { ok: false; error: string };
      if (!body.ok && (body.error === "upstream" || body.error === "bad-request")) throw new Error(body.error);
      return body as GhostLapResult;
    });
    p.catch(() => memo.delete(url));
    memo.set(url, p);
  }
  return p;
}

function useLap(sessionId: string, side: Side, enabled: boolean, retry: number): Load {
  const key = `${sessionId}|${side.driverId}|${side.lap ?? ""}|${retry}`;
  const [got, setGot] = useState<{ key: string; load: Load } | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    fetchLap(sessionId, side).then(
      (result) => alive && setGot({ key, load: { state: "done", result } }),
      () => alive && setGot({ key, load: { state: "failed" } }),
    );
    return () => {
      alive = false;
    };
  }, [key, sessionId, side, enabled]);
  if (!enabled) return { state: "idle" };
  return got?.key === key ? got.load : { state: "loading" };
}

/** Load only once the panel is near the screen (hidden session tabs never fetch). */
function useVisible<T extends Element>() {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) setVisible(true);
    }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, [visible]);
  return [ref, visible] as const;
}

const lapOf = (load: Load): GhostLap | null =>
  load.state === "done" && load.result.ok ? buildGhostLap(load.result.samples, load.result.lap.ms) : null;

/**
 * Two laps driving on the track map at once, with the live gap between them.
 */
export function GhostCar({
  sessionId,
  outline,
  drivers,
  defaultA,
  defaultB,
}: {
  sessionId: string;
  outline: TrackOutline;
  drivers: GhostDriver[];
  defaultA: string;
  defaultB: string;
}) {
  const [a, setA] = useState<Side>({ driverId: defaultA, lap: null });
  const [b, setB] = useState<Side>({ driverId: defaultB, lap: null });
  const [retry, setRetry] = useState(0);
  const [rootRef, visible] = useVisible<HTMLDivElement>();
  const loadA = useLap(sessionId, a, visible, retry);
  const loadB = useLap(sessionId, b, visible, retry);
  const lapA = useMemo(() => lapOf(loadA), [loadA]);
  const lapB = useMemo(() => lapOf(loadB), [loadB]);

  const dA = drivers.find((d) => d.id === a.driverId)!;
  const dB = drivers.find((d) => d.id === b.driverId)!;
  const sameColor = dA.color.toLowerCase() === dB.color.toLowerCase();
  // Two laps of the same driver: tell them apart by lap number.
  const lapNo = (l: Load) => (l.state === "done" && l.result.ok ? l.result.lap.lap : null);
  const sameDriver = dA.id === dB.id;
  const codeA = sameDriver && lapNo(loadA) != null ? `${dA.code}·T${lapNo(loadA)}` : dA.code;
  const codeB = sameDriver && lapNo(loadB) != null ? `${dB.code}·T${lapNo(loadB)}` : dB.code;
  const duration = lapA && lapB ? Math.max(lapA.ms, lapB.ms) : 0;

  const timeRef = useRef(0);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);

  // New pair of laps: back to the start, and play unless the user prefers
  // reduced motion (laps only load in the browser, so `window` exists here).
  const [pair, setPair] = useState<[GhostLap | null, GhostLap | null]>([null, null]);
  if (pair[0] !== lapA || pair[1] !== lapB) {
    setPair([lapA, lapB]);
    setTime(0);
    setPlaying(!!(lapA && lapB) && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  useEffect(() => {
    timeRef.current = 0;
  }, [lapA, lapB]);

  const seek = useCallback(
    (t: number) => {
      const v = Math.max(0, Math.min(duration, t));
      timeRef.current = v;
      setTime(v);
    },
    [duration],
  );

  /* ── Canvas ── */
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
    () => (width && height ? trackTransform(outline.points, outline.rotation, width, height, PADDING) : null),
    [outline, width, height],
  );
  const trackScreen = useMemo(() => (toScreen ? outline.points.map(([x, y]) => toScreen(x, y)) : []), [outline, toScreen]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !toScreen || !width || !height) return;
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    trackScreen.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.strokeStyle = COLORS.track;
    ctx.lineWidth = 12;
    ctx.stroke();
    ctx.strokeStyle = COLORS.trackEdge;
    ctx.lineWidth = 2;
    ctx.stroke();

    if (!lapA || !lapB) return;
    const t = timeRef.current;
    const font = getComputedStyle(canvas).fontFamily;
    // B first so A is on top when they overlap; B is a ring when both share a team colour.
    const cars = [
      { lap: lapB, code: codeB, color: dB.color, ring: sameColor, dy: 14 },
      { lap: lapA, code: codeA, color: dA.color, ring: false, dy: -8 },
    ];
    for (const car of cars) {
      const [x, y] = positionAt(car.lap, t);
      const [sx, sy] = toScreen(x, y);
      ctx.beginPath();
      ctx.arc(sx, sy, 8, 0, Math.PI * 2);
      if (car.ring) {
        ctx.fillStyle = COLORS.base;
        ctx.fill();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = car.color;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(sx, sy, 11, 0, Math.PI * 2);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = COLORS.text;
        ctx.stroke();
      } else {
        ctx.fillStyle = car.color;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = COLORS.text;
        ctx.stroke();
      }
      ctx.font = `600 12px ${font}`;
      ctx.lineWidth = 3;
      ctx.strokeStyle = COLORS.base;
      ctx.strokeText(car.code, sx + 13, sy + car.dy);
      ctx.fillStyle = COLORS.text;
      ctx.fillText(car.code, sx + 13, sy + car.dy);
    }
  }, [toScreen, trackScreen, width, height, lapA, lapB, codeA, codeB, dA.color, dB.color, sameColor]);

  useEffect(() => {
    if (!playing) draw();
  }, [draw, playing, time]);

  useEffect(() => {
    if (!playing || !duration) return;
    let raf = 0;
    let last = performance.now();
    let lastUi = 0;
    const tick = (now: number) => {
      const dt = Math.min(250, now - last);
      last = now;
      let t = timeRef.current + dt * speed;
      const end = t >= duration;
      if (end) t = duration;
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
  }, [playing, speed, duration, draw]);

  const togglePlay = () => {
    if (!duration) return;
    if (!playing && timeRef.current >= duration) seek(0);
    setPlaying((p) => !p);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== " ") return;
    const tag = (e.target as HTMLElement).tagName;
    if (tag === "BUTTON" || tag === "SELECT" || tag === "INPUT" || tag === "A") return;
    e.preventDefault();
    togglePlay();
  };

  /* ── Status ── */
  const failed = loadA.state === "failed" || loadB.state === "failed";
  const message = [loadA, loadB]
    .map((l, i) => (l.state === "done" && !l.result.ok ? `${i ? dB.code : dA.code}: ${ERRORS[l.result.error] ?? l.result.error}` : null))
    .filter(Boolean);
  const noData = [loadA, loadB].some((l) => l.state === "done" && l.result.ok) && (!lapA || !lapB) && !message.length;
  const ready = !!(lapA && lapB);

  const delta = ready ? formatDelta(deltaAt(lapA, lapB, time), codeA, codeB) : null;
  const leaderColor = delta?.leader === codeA ? dA.color : delta?.leader === codeB ? dB.color : undefined;
  const ids = useId();

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      role="group"
      aria-label="Hayalet araç oynatıcısı. Boşluk tuşu oynatır ya da duraklatır."
      aria-keyshortcuts="Space"
      onKeyDown={onKeyDown}
      className="flex flex-col gap-4 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber"
    >
      <div className="grid items-end gap-4 md:grid-cols-[1fr_1fr_auto]">
        <SidePicker id={`${ids}a`} label="Pilot A" drivers={drivers} side={a} onChange={setA} load={loadA} color={dA.color} ring={false} />
        <SidePicker id={`${ids}b`} label="Pilot B" drivers={drivers} side={b} onChange={setB} load={loadB} color={dB.color} ring={sameColor} />
        <button
          type="button"
          onClick={() => {
            setA(b);
            setB(a);
          }}
          className="min-h-11 rounded-md border border-subtle px-4 font-mono text-xs uppercase tracking-widest text-muted hover:border-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-amber"
        >
          Yer değiştir
        </button>
      </div>

      {failed ? (
        <div className="flex items-center gap-4 rounded-md border border-dashed border-subtle p-4 text-sm text-muted" aria-live="polite">
          <span>OpenF1&apos;e ulaşılamadı. Biraz sonra tekrar dene.</span>
          <Button onClick={() => setRetry((n) => n + 1)}>Tekrar dene</Button>
        </div>
      ) : message.length || noData ? (
        <p className="rounded-md border border-dashed border-subtle p-4 text-sm text-muted" aria-live="polite">
          {message.length ? message.join(" · ") : ERRORS["no-data"]}
        </p>
      ) : null}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-muted">Canlı fark</p>
          <p className="font-mono text-4xl font-medium tabular-nums text-amber" aria-label={delta ? undefined : "Fark hesaplanıyor"}>
            {delta ? (
              <>
                {delta.leader && <span style={{ color: leaderColor }}>{delta.leader} </span>}
                {delta.text}
              </>
            ) : (
              "—"
            )}
          </p>
        </div>
        {ready && (
          <p className="font-mono text-sm text-muted">
            <span style={{ color: dA.color }}>{codeA}</span> {formatLapClock(lapA.ms)} ·{" "}
            <span style={{ color: dB.color }}>{codeB}</span> {formatLapClock(lapB.ms)}
            <span className="ml-3 text-primary tabular-nums" aria-label="Turun başından beri geçen süre">
              {formatLapClock(time)}
            </span>
          </p>
        )}
      </div>

      <div ref={boxRef} className="relative rounded-lg bg-[var(--bg-base)]" style={{ height: height || 360 }}>
        <canvas
          ref={canvasRef}
          className="block font-mono"
          style={{ width: width || "100%", height: height || 360 }}
          role="img"
          aria-label={
            ready
              ? `Pist haritasında ${codeA} ve ${codeB} turları aynı anda. ${delta?.leader ? `${delta.leader} ${delta.text}` : "Araçlar eşit"}.`
              : "Pist haritası, turlar yükleniyor"
          }
        />
        {!ready && !failed && !message.length && !noData && (
          <div className="absolute inset-0 flex items-center justify-center" aria-busy="true">
            <span className="font-mono text-xs uppercase tracking-widest text-muted">Turlar yükleniyor…</span>
          </div>
        )}
      </div>

      <label className="flex flex-col gap-1">
        <span className="sr-only">Tur zamanı</span>
        <input
          type="range"
          min={0}
          max={duration || 1}
          step={10}
          value={Math.min(time, duration || 1)}
          disabled={!ready}
          onChange={(e) => {
            setPlaying(false);
            seek(Number(e.target.value));
          }}
          aria-valuetext={formatLapClock(time)}
          className="h-11 w-full accent-[var(--accent-amber)]"
        />
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={togglePlay} disabled={!ready} aria-label={playing ? "Duraklat" : "Oynat"} className="min-w-28">
          {playing ? "❚❚ Duraklat" : "▶ Oynat"}
        </Button>
        <Button
          variant="secondary"
          disabled={!ready}
          onClick={() => {
            seek(0);
            draw();
          }}
          aria-label="Baştan başlat"
        >
          ↺ Baştan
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
              {String(s).replace(".", ",")}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function SidePicker({
  id,
  label,
  drivers,
  side,
  onChange,
  load,
  color,
  ring,
}: {
  id: string;
  label: string;
  drivers: GhostDriver[];
  side: Side;
  onChange: (s: Side) => void;
  load: Load;
  color: string;
  ring: boolean;
}) {
  const laps: LapInfo[] = load.state === "done" ? (load.result.ok ? load.result.laps : load.result.laps ?? []) : [];
  const fastest = load.state === "done" && load.result.ok ? load.result.fastest : null;
  const selectCls =
    "min-h-11 w-full rounded-md border border-subtle bg-raised px-3 font-mono text-sm text-primary focus-visible:outline-2 focus-visible:outline-amber";

  return (
    <fieldset className="grid grid-cols-[1.4fr_1fr] gap-2">
      <legend className="mb-1 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-muted">
        <span
          aria-hidden
          className="inline-block h-3 w-3 rounded-full"
          style={ring ? { border: `3px solid ${color}`, boxShadow: "0 0 0 1px #f4f2ee" } : { background: color }}
        />
        {label}
      </legend>
      <label className="sr-only" htmlFor={`${id}-driver`}>
        {label}: pilot
      </label>
      <select
        id={`${id}-driver`}
        className={selectCls}
        value={side.driverId}
        onChange={(e) => onChange({ driverId: e.target.value, lap: null })}
      >
        {drivers.map((d) => (
          <option key={d.id} value={d.id}>
            {d.code} · {d.name} ({d.team})
          </option>
        ))}
      </select>
      <label className="sr-only" htmlFor={`${id}-lap`}>
        {label}: tur
      </label>
      <select
        id={`${id}-lap`}
        className={selectCls}
        value={side.lap ?? ""}
        disabled={!laps.length}
        onChange={(e) => onChange({ driverId: side.driverId, lap: e.target.value ? Number(e.target.value) : null })}
      >
        <option value="">En hızlı tur{fastest != null ? ` (${fastest})` : ""}</option>
        {laps.map((l) => (
          <option key={l.lap} value={l.lap}>
            Tur {l.lap} · {formatLapClock(l.ms)}
            {l.lap === fastest ? " · en hızlı" : l.pitOut ? " · pit çıkışı" : isSlowLap(l, laps) ? " · yavaş" : ""}
          </option>
        ))}
      </select>
    </fieldset>
  );
}
