"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { autoExaggeration, buildProfile, buildScene, prepare3D } from "./geometry3d";
import { TrackMapSvg } from "./TrackMapSvg";
import type { TrackOutline } from "./types";

export interface TrackViewerProps {
  outline: TrackOutline;
  /** Circuit name, for accessible labels. */
  name: string;
  /** "hero": compact 3D only. "full": 2D/3D switch, controls, elevation profile. */
  variant?: "hero" | "full";
  className?: string;
}

const W = 1000;

const DEG = Math.PI / 180;
const TILT_MIN = 12 * DEG;
const TILT_MAX = 85 * DEG;

const m = (dm: number) => `${Math.round(dm / 10)} m`;

/**
 * Rotatable 3D track ribbon coloured by elevation (CLAUDE.md §4.3, item 2).
 * Drag to orbit (horizontal) and tilt (vertical); arrow keys do the same.
 */
export function TrackViewer({ outline, name, variant = "full", className }: TrackViewerProps) {
  const H = variant === "hero" ? 620 : 520;
  const prepared = useMemo(() => prepare3D(outline), [outline]);
  const [mode, setMode] = useState<"3d" | "2d">("3d");
  const [yaw, setYaw] = useState(-0.5);
  const [tilt, setTilt] = useState(38 * DEG);
  const [exaggeration, setExaggeration] = useState(() => autoExaggeration(prepared));
  const [spinning, setSpinning] = useState(variant === "hero");
  const drag = useRef<{ x: number; y: number } | null>(null);

  // Slow idle spin for the hero until the user touches it (not with reduced motion).
  useEffect(() => {
    if (!spinning) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      setYaw((y) => y + (now - last) * 0.00012);
      last = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const stop = () => setSpinning(false);
    mq.addEventListener("change", stop);
    return () => {
      cancelAnimationFrame(raf);
      mq.removeEventListener("change", stop);
    };
  }, [spinning]);

  const scene = useMemo(
    () => buildScene(prepared, { yaw, tilt, exaggeration }, W, H, variant === "hero" ? 0.02 : 0.016),
    [prepared, yaw, tilt, exaggeration, variant, H],
  );

  const turn = (dYaw: number, dTilt = 0) => {
    setSpinning(false);
    setYaw((y) => y + dYaw);
    if (dTilt) setTilt((t) => Math.min(TILT_MAX, Math.max(TILT_MIN, t + dTilt)));
  };

  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    drag.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
    setSpinning(false);
  };
  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    drag.current = { x: e.clientX, y: e.clientY };
    turn(dx * 0.008, dy * 0.006);
  };
  const onPointerUp = () => {
    drag.current = null;
  };
  const onKeyDown = (e: KeyboardEvent<SVGSVGElement>) => {
    const step = 10 * DEG;
    const map: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, step / 2],
      ArrowDown: [0, -step / 2],
    };
    const d = map[e.key];
    if (!d) return;
    e.preventDefault();
    turn(d[0], d[1]);
  };

  const svg3d = (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${name} 3D görünümü, yüksekliğe göre renklendirilmiş. Döndürmek için sürükle ya da ok tuşlarını kullan.`}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
      className="block h-auto w-full cursor-grab touch-none select-none outline-none focus-visible:outline-2 focus-visible:outline-amber active:cursor-grabbing"
    >
      <path d={scene.ground} fill="none" stroke="#000" strokeOpacity={0.55} strokeWidth={variant === "hero" ? 26 : 20} strokeLinejoin="round" />
      {scene.segments.map((s) => (
        <g key={s.key}>
          <path d={s.wall} fill="var(--accent-amber)" fillOpacity={s.wallOpacity} />
          <path d={s.top} fill={s.color} stroke={s.color} strokeWidth={0.8} strokeLinejoin="round" />
        </g>
      ))}
      <line
        x1={scene.start[0]}
        y1={scene.start[1]}
        x2={scene.start[2]}
        y2={scene.start[3]}
        stroke="#fff"
        strokeWidth={6}
        strokeLinecap="round"
      />
      {variant === "full" && (
        <g aria-hidden fontFamily="var(--font-data), monospace" fontSize={13}>
          {scene.corners.map((c) => (
            <g key={c.label}>
              <circle cx={c.x} cy={c.y} r={13} fill="var(--bg-base)" stroke="var(--text-primary)" strokeOpacity={0.7} strokeWidth={1.5} />
              <text x={c.x} y={c.y} textAnchor="middle" dominantBaseline="central" fill="var(--text-primary)">
                {c.label}
              </text>
            </g>
          ))}
        </g>
      )}
    </svg>
  );

  const climb = prepared.zMax - prepared.zMin;

  if (variant === "hero") {
    return (
      <figure className={`relative m-0 ${className ?? ""}`}>
        {svg3d}
        <figcaption className="pointer-events-none absolute bottom-0 left-0 font-mono text-[11px] uppercase tracking-widest text-muted">
          3D · yükseklik {exaggeration}x abartılı · {m(climb)} fark · sürükleyerek döndür
        </figcaption>
      </figure>
    );
  }

  const profile = buildProfile(prepared, W, 190);
  const lengthKm = (prepared.length / 10000).toFixed(3).replace(".", ",");
  const btn = "flex min-h-11 items-center rounded-md px-4 font-sans text-sm font-bold transition-colors";
  const iconBtn =
    "flex size-11 items-center justify-center rounded-md border border-subtle bg-raised text-primary hover:border-muted";

  return (
    <div className={`flex flex-col gap-5 ${className ?? ""}`}>
      <div className="overflow-hidden rounded-xl border border-subtle bg-[#111318]">
        <div className="flex items-center justify-between gap-4 border-b border-subtle px-4 py-3">
          <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
            {mode === "3d" ? "Sürükle: döndür · yukarı/aşağı: eğ" : "Kuşbakışı · viraj numaraları"}
          </p>
          <div role="group" aria-label="Görünüm" className="flex gap-1 rounded-lg border border-subtle bg-surface p-1">
            {(["2d", "3d"] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={mode === k}
                onClick={() => setMode(k)}
                className={`${btn} ${mode === k ? "bg-primary text-bg" : "text-muted hover:text-primary"}`}
              >
                {k === "2d" ? "Kuşbakışı (2D)" : "3D"}
              </button>
            ))}
          </div>
        </div>

        <div className="px-2 py-2">
          {mode === "3d" ? (
            svg3d
          ) : (
            <div className="mx-auto max-w-3xl p-4">
              <TrackMapSvg outline={outline} title={`${name} kuşbakışı pist haritası`} />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-subtle bg-surface px-5 py-4">
          {mode === "3d" ? (
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor="yukseklik-abartma" className="text-sm text-muted">
                Yükseklik abartma
              </label>
              <input
                id="yukseklik-abartma"
                type="range"
                min={1}
                max={10}
                step={1}
                value={exaggeration}
                onChange={(e) => setExaggeration(Number(e.target.value))}
                className="w-44 accent-amber"
              />
              <span className="w-9 font-mono text-sm text-amber">{exaggeration}x</span>
              <button type="button" aria-label="Sola döndür" className={iconBtn} onClick={() => turn(-20 * DEG)}>
                <RotateIcon flip />
              </button>
              <button type="button" aria-label="Sağa döndür" className={iconBtn} onClick={() => turn(20 * DEG)}>
                <RotateIcon />
              </button>
            </div>
          ) : (
            <span />
          )}
          <dl className="flex flex-wrap gap-x-7 gap-y-2 text-sm">
            <Stat label="En alçak → en yüksek" value={m(climb)} color="var(--accent-red)" />
            {prepared.corners.length > 0 && <Stat label="Viraj" value={String(prepared.corners.length)} />}
            <Stat label="Tur" value={`${lengthKm} km`} color="var(--accent-teal)" />
          </dl>
        </div>
      </div>

      <figure className="m-0 rounded-xl border border-subtle bg-surface px-5 pb-3 pt-4">
        <figcaption className="mb-2 flex flex-wrap justify-between gap-2 text-sm">
          <b>Yükseklik profili</b>
          <span className="font-mono text-[11px] uppercase tracking-widest text-muted">
            x: tur mesafesi · y: en alçak noktaya göre yükseklik
          </span>
        </figcaption>
        <svg viewBox={`0 0 ${W} 190`} role="img" aria-label={`${name} tur boyunca yükseklik profili, ${m(climb)} fark`} className="block h-auto w-full">
          <line x1={44} x2={W} y1={profile.yTop} y2={profile.yTop} stroke="var(--border-subtle)" strokeDasharray="4 6" />
          <line x1={44} x2={W} y1={profile.yBottom} y2={profile.yBottom} stroke="var(--border-subtle)" />
          <path d={profile.area} fill="var(--accent-amber)" fillOpacity={0.12} />
          <path d={profile.line} fill="none" stroke="var(--accent-amber)" strokeWidth={2.5} strokeLinejoin="round" />
          <g fontFamily="var(--font-data), monospace" fontSize={12} fill="var(--text-muted)">
            <text x={0} y={profile.yTop + 4}>{m(climb)}</text>
            <text x={0} y={profile.yBottom + 4}>0 m</text>
            <text x={44} y={186}>0 km</text>
            <text x={W} y={186} textAnchor="end">{lengthKm} km</text>
          </g>
          <g aria-hidden fontFamily="var(--font-data), monospace" fontSize={11} fill="var(--text-primary)" fillOpacity={0.75}>
            {profile.corners.map((c) => (
              <text key={c.label} x={c.x} y={c.y} textAnchor="middle">
                {c.label}
              </text>
            ))}
          </g>
        </svg>
      </figure>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex items-baseline gap-2">
      <dt className="text-muted">{label}</dt>
      <dd className="m-0 font-mono font-medium" style={{ color }}>
        {value}
      </dd>
    </div>
  );
}

function RotateIcon({ flip }: { flip?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M21 12a9 9 0 1 1-3-6.7M21 4v5h-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
