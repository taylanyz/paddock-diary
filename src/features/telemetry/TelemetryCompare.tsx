"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { onPageEvent } from "@/lib/page-events";
import { alignLaps, isSlowLap, type LapInfo } from "./lib/trace";
import type { LapTelemetryResult } from "./server";
import { TelemetryCharts, type ChartDriver } from "./TelemetryCharts";

export type TelemetryDriver = {
  id: string;
  code: string;
  name: string;
  team: string;
  color: string;
};

type Side = { driverId: string; lap: number | null };
type Load =
  | { state: "idle" | "loading" }
  | { state: "done"; result: LapTelemetryResult }
  | { state: "failed" };

const ERRORS: Record<string, string> = {
  "no-session": "Seans bulunamadı.",
  "no-openf1": "Bu seans OpenF1 ile eşleşmemiş.",
  "no-driver": "Pilotun bu seanstaki araç numarası bulunamadı.",
  "no-laps": "Bu pilotun zamanlı turu yok.",
  "no-lap": "Bu tur zamanlı değil (pit, güvenlik aracı ya da yarış dışı). Listeden başka bir tur seç.",
  "no-data": "Bu tur için telemetri verisi yok.",
};

// Responses stay valid for the whole visit: past sessions never change.
const memo = new Map<string, Promise<LapTelemetryResult>>();
function fetchLap(sessionId: string, side: Side): Promise<LapTelemetryResult> {
  const q = new URLSearchParams({ session: sessionId, driver: side.driverId });
  if (side.lap != null) q.set("lap", String(side.lap));
  const url = `/api/telemetry?${q}`;
  let p = memo.get(url);
  if (!p) {
    p = fetch(url).then(async (res) => {
      const body = (await res.json()) as LapTelemetryResult | { ok: false; error: string };
      if (!body.ok && (body.error === "upstream" || body.error === "bad-request")) throw new Error(body.error);
      return body as LapTelemetryResult;
    });
    p.catch(() => memo.delete(url));
    memo.set(url, p);
  }
  return p;
}

function useLap(sessionId: string, side: Side, enabled: boolean, retry: number): Load {
  // Store the outcome with the request it belongs to; anything else is "loading".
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

/** Load only once the panel is on screen (hidden session tabs never fetch). */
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

const lapText = (ms: number) => {
  const m = Math.floor(ms / 60_000);
  return `${m}:${((ms % 60_000) / 1000).toFixed(3).padStart(6, "0")}`;
};

export function TelemetryCompare({
  sessionId,
  drivers,
  defaultA,
  defaultB,
}: {
  sessionId: string;
  drivers: TelemetryDriver[];
  defaultA: string;
  defaultB: string;
}) {
  const [a, setA] = useState<Side>({ driverId: defaultA, lap: null });
  const [b, setB] = useState<Side>({ driverId: defaultB, lap: null });
  const [retry, setRetry] = useState(0);
  const [fromNote, setFromNote] = useState<string | null>(null);
  const [ref, visible] = useVisible<HTMLDivElement>();

  // A diary note can open this comparison on its drivers and lap.
  useEffect(
    () =>
      onPageEvent("paddock:compare-laps", (d) => {
        if (d.sessionId !== sessionId) return;
        const known = (id: string | null) => (id && drivers.some((x) => x.id === id) ? id : null);
        const driverA = known(d.driverA) ?? defaultA;
        const driverB = known(d.driverB) ?? (driverA === defaultA ? defaultB : defaultA);
        setA({ driverId: driverA, lap: d.lap });
        setB({ driverId: driverB, lap: d.sameLap ? d.lap : null });
        setFromNote(d.lap != null ? `Nottan açıldı · tur ${d.lap}` : "Nottan açıldı · en hızlı turlar");
      }),
    [sessionId, drivers, defaultA, defaultB],
  );
  const loadA = useLap(sessionId, a, visible, retry);
  const loadB = useLap(sessionId, b, visible, retry);

  const dA = drivers.find((d) => d.id === a.driverId)!;
  const dB = drivers.find((d) => d.id === b.driverId)!;
  const traceA = loadA.state === "done" && loadA.result.ok ? loadA.result.trace : null;
  const traceB = loadB.state === "done" && loadB.result.ok ? loadB.result.trace : null;
  const aligned = useMemo(() => (traceA && traceB ? alignLaps(traceA, traceB) : null), [traceA, traceB]);

  const sameColor = dA.color.toLowerCase() === dB.color.toLowerCase();
  const chartDrivers = useMemo<[ChartDriver, ChartDriver]>(
    () => [
      { code: dA.code, color: dA.color, dashed: false },
      { code: dB.code, color: dB.color, dashed: sameColor },
    ],
    [dA.code, dA.color, dB.code, dB.color, sameColor],
  );

  const failed = loadA.state === "failed" || loadB.state === "failed";
  const loading = !failed && (loadA.state !== "done" || loadB.state !== "done");
  const message = [loadA, loadB]
    .map((l, i) => (l.state === "done" && !l.result.ok ? `${i ? dB.code : dA.code}: ${ERRORS[l.result.error] ?? l.result.error}` : null))
    .filter(Boolean);

  return (
    <div ref={ref}>
      <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-4">
        <SidePicker
          label="Pilot A"
          drivers={drivers}
          side={a}
          onChange={(s) => {
            setA(s);
            setFromNote(null);
          }}
          load={loadA}
          color={dA.color}
          dashed={false}
        />
        <SidePicker
          label="Pilot B"
          drivers={drivers}
          side={b}
          onChange={(s) => {
            setB(s);
            setFromNote(null);
          }}
          load={loadB}
          color={dB.color}
          dashed={sameColor}
        />
        <button
          type="button"
          onClick={() => {
            setA(b);
            setB(a);
          }}
          className="min-h-11 rounded-md border border-subtle px-4 font-mono text-xs uppercase tracking-widest text-muted hover:border-muted hover:text-primary"
        >
          Yer değiştir
        </button>
      </div>

      {fromNote && (
        <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber/40 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-amber">
          {fromNote}
        </p>
      )}

      {traceA && traceB && (
        <p className="mt-4 font-mono text-sm">
          <span style={{ color: dA.color }}>{dA.code}</span> {lapText(traceA.ms)} ·{" "}
          <span style={{ color: dB.color }}>{dB.code}</span> {lapText(traceB.ms)}{" "}
          <span className="text-muted">
            ({traceB.ms >= traceA.ms ? "+" : "−"}
            {(Math.abs(traceB.ms - traceA.ms) / 1000).toFixed(3)} sn)
          </span>
        </p>
      )}

      <div className="mt-4" aria-live="polite">
        {failed ? (
          <div className="flex items-center gap-4 rounded-md border border-dashed border-subtle p-4 text-sm text-muted">
            <span>OpenF1&apos;e ulaşılamadı. Biraz sonra tekrar dene.</span>
            <button
              type="button"
              onClick={() => setRetry((n) => n + 1)}
              className="min-h-11 rounded-md bg-red px-4 font-medium text-primary"
            >
              Tekrar dene
            </button>
          </div>
        ) : message.length ? (
          <p className="rounded-md border border-dashed border-subtle p-4 text-sm text-muted">{message.join(" · ")}</p>
        ) : loading || !aligned ? (
          <div className="h-[640px] animate-pulse rounded-md bg-raised" aria-busy="true">
            <span className="sr-only">Telemetri yükleniyor</span>
          </div>
        ) : (
          <TelemetryCharts data={aligned} drivers={chartDrivers} />
        )}
      </div>
    </div>
  );
}

function SidePicker({
  label,
  drivers,
  side,
  onChange,
  load,
  color,
  dashed,
}: {
  label: string;
  drivers: TelemetryDriver[];
  side: Side;
  onChange: (s: Side) => void;
  load: Load;
  color: string;
  dashed: boolean;
}) {
  const laps: LapInfo[] = load.state === "done" ? (load.result.ok ? load.result.laps : load.result.laps ?? []) : [];
  const fastest = load.state === "done" && load.result.ok ? load.result.fastest : null;
  const shownLap = side.lap ?? fastest;
  const selectCls =
    "min-h-11 w-full rounded-md border border-subtle bg-raised px-3 font-mono text-sm text-primary focus-visible:outline-2 focus-visible:outline-amber";

  return (
    <fieldset className="grid grid-cols-[1.4fr_1fr] gap-2">
      <legend className="mb-1 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-muted">
        <span
          aria-hidden
          className="inline-block w-6"
          style={{ borderTop: `3px ${dashed ? "dashed" : "solid"} ${color}` }}
        />
        {label}
      </legend>
      <label className="sr-only" htmlFor={`${label}-driver`}>
        {label}: pilot
      </label>
      <select
        id={`${label}-driver`}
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
      <label className="sr-only" htmlFor={`${label}-lap`}>
        {label}: tur
      </label>
      <select
        id={`${label}-lap`}
        className={selectCls}
        value={shownLap ?? ""}
        disabled={!laps.length}
        onChange={(e) => onChange({ driverId: side.driverId, lap: Number(e.target.value) })}
      >
        {!laps.length && <option value="">En hızlı tur</option>}
        {laps.map((l) => (
          <option key={l.lap} value={l.lap}>
            Tur {l.lap} · {lapText(l.ms)}
            {l.lap === fastest ? " · en hızlı" : l.pitOut ? " · pit çıkışı" : isSlowLap(l, laps) ? " · yavaş" : ""}
          </option>
        ))}
      </select>
    </fieldset>
  );
}
