"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import type { TrackOutline } from "@/features/track-map/types";
import { trackAspect, trackTransform } from "@/features/replay/lib/replay";
import {
  UNITS_PER_M,
  cornerPositions,
  groupPasses,
  heatColor,
  pointAt,
  resampleLoop,
  smoothLoop,
} from "./lib/heatmap";
import type { BrakeMap, HeatmapKind, HeatmapResult, OvertakeMap, Progress } from "./server";

export type HeatmapSession = { id: string; label: string; brakes: boolean; overtakes: boolean };

export interface HeatmapProps {
  outline: TrackOutline;
  sessions: HeatmapSession[];
  defaultBrakes: string | null;
  defaultOvertakes: string | null;
}

type Load =
  | { state: "loading"; progress: Progress | null }
  | { state: "error"; message: string }
  | { state: "ready"; data: BrakeMap | OvertakeMap };

const W = 800;
const PADDING = 36;
const MAX_ASPECT = 0.8;
/** SVG has CSS variables, but the ramp is computed: these mirror globals.css. */
const TRACK = "#2a2e37";
const TEXT = "#f4f2ee";
const MUTED = "#9a9fab";
const BASE = "#0b0c0f";
const AMBER = "#ffb020";

const ERRORS: Record<string, string> = {
  "no-openf1": "Bu seans için OpenF1 verisi yok (yalnızca 2023 ve sonrası).",
  "no-outline": "Bu pist için harita verisi yok.",
  "no-results": "Bu seansın sonuçları henüz içe aktarılmadı.",
  "not-race": "Geçişler yalnızca yarış ve sprint için var.",
  "no-data": "OpenF1 bu seans için kullanılabilir tur verisi vermedi.",
  upstream: "OpenF1'e ulaşılamadı ya da istek sınırına takıldı. Biraz bekleyip tekrar dene.",
};

/**
 * Heat map over the track: where drivers brake (fastest laps of a session)
 * and where passes happen (race/sprint). Data loads only once the panel is
 * scrolled into view; the first build of a session can take a minute or two.
 */
export function Heatmap({ outline, sessions, defaultBrakes, defaultOvertakes }: HeatmapProps) {
  const [tab, setTab] = useState<HeatmapKind>(defaultBrakes ? "brakes" : "overtakes");
  const [brakeSession, setBrakeSession] = useState(defaultBrakes);
  const [raceSession, setRaceSession] = useState(defaultOvertakes);
  const [loads, setLoads] = useState<Record<string, Load>>({});
  const [visible, setVisible] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const started = useRef(new Set<string>());

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const sessionId = tab === "brakes" ? brakeSession : raceSession;
  const k = sessionId ? `${tab}:${sessionId}` : null;

  const start = useCallback((kind: HeatmapKind, id: string) => {
    const key = `${kind}:${id}`;
    started.current.add(key);
    const set = (l: Load) => setLoads((m) => ({ ...m, [key]: l }));
    set({ state: "loading", progress: null });
    const q = `session=${encodeURIComponent(id)}&kind=${kind}`;
    const poll = setInterval(async () => {
      try {
        const r = await fetch(`/api/heatmap?${q}`);
        const body = (await r.json()) as { progress: Progress | null };
        setLoads((m) => (m[key]?.state === "loading" ? { ...m, [key]: { state: "loading", progress: body.progress } } : m));
      } catch {
        /* progress is best effort */
      }
    }, 2000);
    fetch(`/api/heatmap?${q}`, { method: "POST" })
      .then(async (r) => {
        const body = (await r.json()) as HeatmapResult | { ok: false; error: string };
        if (body.ok) set({ state: "ready", data: body.data });
        else set({ state: "error", message: ERRORS[body.error] ?? "Isı haritası hazırlanamadı." });
      })
      .catch(() => set({ state: "error", message: "Bağlantı kesildi. Tekrar dene." }))
      .finally(() => clearInterval(poll));
  }, []);

  // Lazy: the first build costs OpenF1 requests, so wait until the panel is on screen.
  useEffect(() => {
    if (!visible || !k || !sessionId || started.current.has(k)) return;
    start(tab, sessionId);
  }, [visible, k, tab, sessionId, start]);

  const load = k ? loads[k] : undefined;
  const brakeOptions = sessions.filter((s) => s.brakes);
  const raceOptions = sessions.filter((s) => s.overtakes);

  return (
    <div ref={rootRef} className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Segmented<HeatmapKind>
          label="Isı haritası türü"
          value={tab}
          onChange={setTab}
          options={[
            { value: "brakes", label: "Frenleme" },
            { value: "overtakes", label: "Geçişler" },
          ]}
        />
        {tab === "brakes" && brakeOptions.length > 1 && (
          <SessionSelect label="Seans" value={brakeSession} options={brakeOptions} onChange={setBrakeSession} />
        )}
        {tab === "overtakes" && raceOptions.length > 1 && (
          <SessionSelect label="Yarış" value={raceSession} options={raceOptions} onChange={setRaceSession} />
        )}
      </div>

      {!sessionId ? (
        <p className="text-sm text-muted">
          {tab === "brakes"
            ? "Bu hafta OpenF1 verisi olan bir seans yok."
            : "Geçişler yalnızca yarış ve sprint için gösterilir; bu hafta OpenF1 verisi olan bir yarış yok."}
        </p>
      ) : !load || load.state === "loading" ? (
        <Preparing kind={tab} progress={load?.state === "loading" ? load.progress : null} />
      ) : load.state === "error" ? (
        <div className="flex flex-col items-start gap-4 rounded-lg border border-dashed border-subtle p-8" aria-live="polite">
          <p className="max-w-prose text-sm text-muted">{load.message}</p>
          <Button onClick={() => start(tab, sessionId)}>Tekrar dene</Button>
        </div>
      ) : load.data.kind === "brakes" ? (
        <BrakeView outline={outline} data={load.data} />
      ) : (
        <OvertakeView outline={outline} data={load.data} />
      )}
    </div>
  );
}

function SessionSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string | null;
  options: HeatmapSession[];
  onChange: (v: string) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center gap-3">
      <label htmlFor={id} className="font-mono text-[11px] uppercase tracking-widest text-muted">
        {label}
      </label>
      <select
        id={id}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 rounded-md border border-subtle bg-raised px-3 text-sm text-primary focus-visible:outline-2 focus-visible:outline-amber"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function Preparing({ kind, progress }: { kind: HeatmapKind; progress: Progress | null }) {
  const pct = progress && progress.total ? Math.round((progress.done / progress.total) * 100) : null;
  return (
    <div className="flex flex-col items-start gap-4 rounded-lg border border-dashed border-subtle p-8" aria-live="polite" aria-busy="true">
      <p className="font-display text-2xl font-bold uppercase">Isı haritası hazırlanıyor…</p>
      <p className="max-w-prose text-sm text-muted">
        {kind === "brakes"
          ? "Her pilotun en hızlı turunun telemetrisi ve konumu OpenF1'den tek tek çekiliyor. İlk seferde bir iki dakika sürebilir; veri saklanır, sonra anında açılır."
          : "Geçişler ve araç konumları okunuyor. Yarış tekrarı henüz indirilmediyse önce o hazırlanır (yaklaşık bir dakika, bir kez)."}
      </p>
      <div className="flex items-center gap-3">
        <div className="h-1 w-64 overflow-hidden rounded bg-raised">
          {pct === null ? (
            <div className="h-full w-1/3 animate-pulse bg-teal" />
          ) : (
            <div className="h-full bg-teal transition-[width]" style={{ width: `${pct}%` }} />
          )}
        </div>
        {progress && progress.total > 1 && (
          <span className="font-mono text-xs text-muted">
            {progress.done}/{progress.total} · {progress.label}
          </span>
        )}
      </div>
    </div>
  );
}

/* ───────────── Shared map frame ───────────── */

function useFrame(outline: TrackOutline) {
  return useMemo(() => {
    const aspect = Math.min(MAX_ASPECT, trackAspect(outline.points, outline.rotation));
    const h = Math.round(W * aspect);
    const f = trackTransform(outline.points, outline.rotation, W, h, PADDING);
    const path =
      outline.points.map(([x, y], i) => {
        const [sx, sy] = f(x, y);
        return `${i ? "L" : "M"}${sx.toFixed(1)} ${sy.toFixed(1)}`;
      }).join(" ") + " Z";
    const loop = resampleLoop(outline.points, 10 * UNITS_PER_M);
    const corners = cornerPositions(loop, outline.corners);
    return { h, f, path, loop, corners };
  }, [outline]);
}

function CornerLabels({ outline, f }: { outline: TrackOutline; f: (x: number, y: number) => [number, number] }) {
  return (
    <g aria-hidden>
      {outline.corners.map((c) => {
        const [sx, sy] = f(c.x, c.y);
        // Label outward from the track, along the corner's angle.
        const a = ((c.angle + outline.rotation) * Math.PI) / 180;
        const lx = sx + Math.cos(a) * 18, ly = sy - Math.sin(a) * 18;
        return (
          <text key={`${c.number}${c.letter}`} x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fontSize={10} fill={MUTED} className="font-mono">
            {c.number}
            {c.letter}
          </text>
        );
      })}
    </g>
  );
}

/* ───────────── Braking ───────────── */

function BrakeView({ outline, data }: { outline: TrackOutline; data: BrakeMap }) {
  const { h, f, path } = useFrame(outline);
  const glowId = useId();
  const share = useMemo(() => smoothLoop(data.share, 1), [data.share]);
  const pts = useMemo(() => data.points.map(([x, y]) => f(x, y)), [data.points, f]);
  const top = data.zones.slice(0, 8);

  const segments = pts.map((p, i) => {
    const q = pts[(i + 1) % pts.length];
    const v = Number.isFinite(share[i]) ? share[i] : 0;
    return { p, q, v };
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <figure className="flex flex-col gap-3">
        <svg viewBox={`0 0 ${W} ${h}`} className="w-full" role="img" aria-label={brakeSummary(data)}>
          <defs>
            <filter id={glowId} x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>
          <path d={path} fill="none" stroke={TRACK} strokeWidth={14} strokeLinejoin="round" />
          {/* Glow under the band where many drivers brake. */}
          <g filter={`url(#${glowId})`} opacity={0.9}>
            {segments.map(({ p, q, v }, i) =>
              v >= 0.3 ? (
                <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={heatColor(v)} strokeWidth={10 + 14 * v} strokeLinecap="round" />
              ) : null,
            )}
          </g>
          {/* Band: colour and thickness both grow with the share of drivers braking. */}
          {segments.map(({ p, q, v }, i) => (
            <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={heatColor(v)} strokeWidth={2 + 8 * v} strokeLinecap="round" opacity={0.45 + 0.55 * v} />
          ))}
          <CornerLabels outline={outline} f={f} />
          {top.map((z) => {
            const mid = zoneMid(data, z.from, z.to);
            const [x, y] = f(mid[0], mid[1]);
            return (
              <g key={z.rank}>
                <circle cx={x} cy={y} r={11} fill={BASE} stroke={TEXT} strokeWidth={1.5} />
                <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={700} fill={TEXT} className="font-mono">
                  {z.rank}
                </text>
              </g>
            );
          })}
        </svg>
        <figcaption className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Legend />
          <span className="font-mono text-[11px] text-muted">
            {data.drivers}/{data.driversTotal} pilotun en hızlı turu · {data.binM} m aralık · Kaynak: OpenF1 car_data + location
          </span>
        </figcaption>
      </figure>

      <div>
        <h4 className="mb-3 font-display text-xl font-bold uppercase">En sert frenler</h4>
        {top.length ? (
          <ol className="flex flex-col divide-y divide-subtle rounded-lg border border-subtle">
            {top.map((z) => (
              <li key={z.rank} className="flex items-center gap-3 px-3 py-2.5">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-primary font-mono text-xs font-bold">
                  {z.rank}
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-sm">
                    <span className="font-bold">{z.corner ?? "—"}</span> · {z.entry}→{z.min} km/sa
                  </p>
                  <p className="font-mono text-[11px] text-muted">
                    {z.drivers} pilot · −{z.entry - z.min} km/sa · {formatG(z.peakG)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-muted">Pilotların yarısından fazlasının fren yaptığı bir bölge bulunamadı.</p>
        )}
        <p className="mt-3 text-xs text-muted">
          Bölge: pilotların en az yarısının frende olduğu kesim. Hızlar pilot ortalaması; sıra kaybedilen hıza göre.
        </p>
      </div>
    </div>
  );
}

function zoneMid(data: BrakeMap, from: number, to: number): [number, number] {
  const n = data.points.length;
  const w = data.binM * UNITS_PER_M;
  const a = Math.floor(from / w);
  let b = Math.floor(to / w);
  if (b < a) b += n;
  return data.points[Math.floor((a + b) / 2) % n];
}

function Legend() {
  return (
    <div className="flex items-center gap-3">
      <span className="font-mono text-[11px] uppercase tracking-widest text-muted">Fren yapan pilot</span>
      <span className="font-mono text-[11px] text-muted">%0</span>
      <svg width="120" height="14" aria-hidden>
        <defs>
          <linearGradient id="heat-legend">
            <stop offset="0" stopColor={heatColor(0)} />
            <stop offset="0.5" stopColor={heatColor(0.5)} />
            <stop offset="1" stopColor={heatColor(1)} />
          </linearGradient>
        </defs>
        {/* Thickness grows with the value too, so the scale reads without colour. */}
        <polygon points="0,9 120,2 120,12 0,10" fill="url(#heat-legend)" />
      </svg>
      <span className="font-mono text-[11px] text-muted">%100</span>
    </div>
  );
}

function brakeSummary(data: BrakeMap): string {
  const z = data.zones.slice(0, 3).map((z) => `${z.corner ?? "bölge"} ${z.entry}'den ${z.min} km/sa'ya`);
  return `Frenleme ısı haritası. En sert frenler: ${z.join(", ") || "yok"}.`;
}

const formatG = (g: number) => `${g.toFixed(1).replace(".", ",")} g`;

/* ───────────── Overtakes ───────────── */

function OvertakeView({ outline, data }: { outline: TrackOutline; data: OvertakeMap }) {
  const { h, f, path, loop, corners } = useFrame(outline);
  const [lapOne, setLapOne] = useState(false);
  const checkId = useId();
  const passes = useMemo(() => (lapOne ? data.passes : data.passes.filter((p) => p.lap > 1)), [data.passes, lapOne]);
  const groups = useMemo(() => groupPasses(passes, corners), [passes, corners]);
  const lapOneCount = data.passes.length - data.passes.filter((p) => p.lap > 1).length;
  const best = groups[0];
  const max = best?.count ?? 1;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <figure className="flex flex-col gap-3">
        <svg
          viewBox={`0 0 ${W} ${h}`}
          className="w-full"
          role="img"
          aria-label={`Geçiş haritası: ${passes.length} geçiş.${best ? ` En çok ${best.corner}, ${best.count} geçiş.` : ""}`}
        >
          <path d={path} fill="none" stroke={TRACK} strokeWidth={14} strokeLinejoin="round" />
          <CornerLabels outline={outline} f={f} />
          {passes.map((p, i) => {
            const [x, y] = f(p.x, p.y);
            return (
              <circle key={i} cx={x} cy={y} r={4} fill={AMBER} fillOpacity={0.55} stroke={BASE} strokeWidth={1}>
                <title>{`${p.lap}. tur · ${p.byCode} → ${p.onCode}`}</title>
              </circle>
            );
          })}
          {groups.slice(0, 6).map((g) => {
            const [px, py] = pointAt(loop, g.s);
            const [x, y] = f(px, py);
            return (
              <g key={g.corner} aria-hidden>
                <rect x={x + 10} y={y - 22} width={34 + g.corner.length * 6} height={20} rx={4} fill={BASE} stroke={TEXT} strokeWidth={1} />
                <text x={x + 16} y={y - 12} dominantBaseline="central" fontSize={11} fill={TEXT} className="font-mono">
                  {g.corner} · {g.count}
                </text>
              </g>
            );
          })}
        </svg>
        <figcaption className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <span className="flex items-center gap-2 font-mono text-[11px] text-muted">
            <svg width="10" height="10" aria-hidden>
              <circle cx="5" cy="5" r="4" fill={AMBER} fillOpacity={0.55} />
            </svg>
            Bir nokta = bir geçiş (geçen aracın o anki konumu)
          </span>
          <span className="font-mono text-[11px] text-muted">
            Kaynak: {data.source === "openf1" ? "OpenF1 overtakes" : "replay sıralama değişimleri (tahmini)"} + replay konumu
          </span>
        </figcaption>
      </figure>

      <div>
        <h4 className="mb-1 font-display text-xl font-bold uppercase">Geçişler</h4>
        <p className="mb-3 font-mono text-sm">
          {best ? (
            <>
              En çok geçiş: <span className="font-bold text-amber">{best.corner}</span> · {best.count}
            </>
          ) : (
            "Geçiş yok"
          )}
        </p>
        <div className="mb-3 flex min-h-11 items-center gap-2">
          <input
            id={checkId}
            type="checkbox"
            checked={lapOne}
            onChange={(e) => setLapOne(e.target.checked)}
            className="size-5 accent-amber"
          />
          <label htmlFor={checkId} className="text-sm">
            1. turu dahil et <span className="font-mono text-xs text-muted">({lapOneCount} geçiş)</span>
          </label>
        </div>
        {groups.length > 0 && (
          <ul className="flex flex-col gap-1.5">
            {groups.slice(0, 10).map((g) => (
              <li key={g.corner} className="grid grid-cols-[72px_1fr_32px] items-center gap-2 font-mono text-xs">
                <span className="truncate">{g.corner}</span>
                <span className="h-2 rounded-sm bg-raised">
                  <span className="block h-full rounded-sm bg-amber" style={{ width: `${(g.count / max) * 100}%` }} />
                </span>
                <span className="text-right">{g.count}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-muted">
          {data.source === "openf1"
            ? `OpenF1 ${data.reported} geçiş bildirdi; ${data.pit} tanesi pit girişi/çıkışı sırasında olduğu için sayılmadı.`
            : "OpenF1 bu yarış için geçiş verisi vermedi; noktalar replay'deki sıralama değişimlerinden tahmin edildi."}
          {data.noPosition ? ` ${data.noPosition} geçişin konumu bulunamadı.` : ""} 1. turdaki sıra değişimleri varsayılan olarak gizli.
        </p>
      </div>
    </div>
  );
}
