"use client";

import { useId, useState } from "react";
import { formatPoints } from "../lib/season";

export type PointsSeries = {
  label: string;
  /** team colour of the entity; the comparison line is drawn grey and dashed */
  color: string;
  dashed?: boolean;
  points: [round: number, total: number][];
};

const W = 760;
const H = 260;
const PAD = { top: 16, right: 72, bottom: 28, left: 40 };

/**
 * Running championship total per round. One axis; lines 2 px; the entity
 * line in its team colour, the leader dashed grey. Both are named at their
 * ends and in the legend, so identity never rests on colour. Crosshair +
 * tooltip on hover/focus; the table under the chart is the text view.
 */
export function PointsChart({
  series,
  rounds,
  title,
}: {
  series: PointsSeries[];
  /** round → short race-week name for the tooltip */
  rounds: Record<number, string>;
  title: string;
}) {
  const id = useId();
  const [hover, setHover] = useState<number | null>(null);
  const all = series.flatMap((s) => s.points);
  if (!all.length) return null;

  const minR = Math.min(...all.map((p) => p[0]));
  const maxR = Math.max(...all.map((p) => p[0]));
  const maxY = Math.max(10, ...all.map((p) => p[1]));
  // Round tick step (10, 20, 25, 50, 100, …) so there are at most five gridlines.
  const step = [10, 20, 25, 50, 100, 150, 200, 250].find((st) => maxY / st <= 4) ?? 500;
  const niceMax = Math.ceil(maxY / step) * step;
  const x = (r: number) => PAD.left + ((r - minR) / Math.max(1, maxR - minR)) * (W - PAD.left - PAD.right);
  const y = (v: number) => PAD.top + (1 - v / niceMax) * (H - PAD.top - PAD.bottom);
  const ticks = Array.from({ length: niceMax / step + 1 }, (_, i) => i * step);
  const roundList = [...new Set(all.map((p) => p[0]))].sort((a, b) => a - b);

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    let best = roundList[0];
    for (const r of roundList) if (Math.abs(x(r) - px) < Math.abs(x(best) - px)) best = r;
    setHover(best);
  }

  const at = (s: PointsSeries, r: number) => {
    let v: number | null = null;
    for (const [pr, pv] of s.points) if (pr <= r) v = pv;
    return v;
  };

  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="flex flex-wrap items-center justify-between gap-3">
        <span id={`${id}-t`} className="font-mono text-[11px] uppercase tracking-widest text-muted">
          {title}
        </span>
        <ul className="flex gap-4 text-xs text-muted" aria-label="Çizgiler">
          {series.map((s) => (
            <li key={s.label} className="flex items-center gap-2">
              <svg width="22" height="6" aria-hidden>
                <line
                  x1="1"
                  x2="21"
                  y1="3"
                  y2="3"
                  stroke={s.dashed ? "var(--text-muted)" : s.color}
                  strokeWidth="2"
                  strokeDasharray={s.dashed ? "4 3" : undefined}
                  strokeLinecap="round"
                />
              </svg>
              {s.label}
            </li>
          ))}
        </ul>
      </figcaption>
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full touch-none"
          role="img"
          aria-labelledby={`${id}-t`}
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="var(--border-subtle)" strokeWidth="1" />
              <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" className="fill-[var(--text-muted)] font-mono text-[10px]">
                {t}
              </text>
            </g>
          ))}
          {roundList
            .filter((r, i) => i % 3 === 0 || r === maxR)
            .map((r) => (
              <text key={r} x={x(r)} y={H - 8} textAnchor="middle" className="fill-[var(--text-muted)] font-mono text-[10px]">
                {r}
              </text>
            ))}
          {hover != null && (
            <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={H - PAD.bottom} stroke="var(--text-muted)" strokeWidth="1" />
          )}
          {series.map((s) => {
            const d = s.points.map(([r, v], i) => `${i ? "L" : "M"}${x(r).toFixed(1)},${y(v).toFixed(1)}`).join("");
            const last = s.points.at(-1)!;
            return (
              <g key={s.label}>
                <path
                  d={d}
                  fill="none"
                  stroke={s.dashed ? "var(--text-muted)" : s.color}
                  strokeWidth="2"
                  strokeDasharray={s.dashed ? "5 4" : undefined}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                <text x={x(last[0]) + 8} y={y(last[1]) + 4} className="fill-[var(--text-primary)] font-mono text-[11px]">
                  {formatPoints(last[1])}
                </text>
                {hover != null && at(s, hover) != null && (
                  <circle
                    cx={x(hover)}
                    cy={y(at(s, hover)!)}
                    r="4"
                    fill={s.dashed ? "var(--text-muted)" : s.color}
                    stroke="var(--bg-surface)"
                    strokeWidth="2"
                  />
                )}
              </g>
            );
          })}
        </svg>
        {hover != null && (
          <div
            role="status"
            className="pointer-events-none absolute top-2 rounded-md border border-subtle bg-raised px-3 py-2 text-xs shadow-lg"
            style={{ left: `${(x(hover) / W) * 100}%`, transform: x(hover) > W / 2 ? "translateX(calc(-100% - 12px))" : "translateX(12px)" }}
          >
            <p className="font-mono uppercase tracking-widest text-muted">
              Tur {hover} ·{" "}
              <span lang="en" className="normal-case">
                {rounds[hover] ?? ""}
              </span>
            </p>
            {series.map((s) => (
              <p key={s.label} className="mt-1 flex justify-between gap-4 text-primary">
                <span>{s.label}</span>
                <span className="font-mono tabular-nums">{formatPoints(at(s, hover) ?? 0)}</span>
              </p>
            ))}
          </div>
        )}
      </div>
    </figure>
  );
}
