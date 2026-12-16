"use client";

import { useEffect, useRef, useState } from "react";
import uPlot from "uplot";
import { Segmented } from "@/components/ui/segmented";
import "uplot/dist/uPlot.min.css";
import type { TrackStatusPeriod } from "./lib/race";

export type StoryDriver = {
  id: string;
  code: string;
  name: string;
  color: string;
  dashed: boolean;
  position: number | null;
  status: string | null;
  gaps: (number | null)[];
  pitLaps: number[];
};

const CAPS = [
  { value: 30, label: "30 sn" },
  { value: 60, label: "60 sn" },
  { value: 0, label: "Tümü" },
];

const PERIOD_STYLE: Record<TrackStatusPeriod["kind"], { label: string; color: string }> = {
  SC: { label: "GA", color: "--event-sc" },
  VSC: { label: "SGA", color: "--event-vsc" },
  RED: { label: "KB", color: "--event-red-flag" },
};

function cssVar(name: string, fallback: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

function rgba(hex: string, a: number) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

const fmtGap = (g: number | null) => (g == null ? "—" : g === 0 ? "LİDER" : `+${g.toFixed(1)}`);

/**
 * Yarış hikayesi grafiği: every car's gap to the leader, lap by lap. Leader on
 * top. Safety car / VSC / red flag laps are shaded, pit stops are dots, so
 * undercuts show as a dot followed by a line jumping ahead of a rival.
 */
export function RaceStoryChart({
  laps,
  drivers,
  periods,
}: {
  laps: number[];
  drivers: StoryDriver[];
  periods: TrackStatusPeriod[];
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<uPlot | null>(null);
  const [cap, setCap] = useState(60);
  const [hidden, setHidden] = useState<Set<string>>(() => new Set());
  const [idx, setIdx] = useState<number | null>(null);
  const hiddenRef = useRef(hidden);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const muted = cssVar("--text-muted", "#9A9FAB");
    const grid = cssVar("--border-subtle", "#2A2E37");
    const bg = cssVar("--bg-surface", "#15171C");
    const mono = getComputedStyle(document.body).getPropertyValue("--font-data").trim() || "monospace";
    const font = `11px ${mono}`;
    const maxGap = Math.max(0, ...drivers.flatMap((d) => d.gaps.filter((g): g is number => g != null)));
    const top = cap > 0 ? Math.min(cap, maxGap) : maxGap;
    let raf = 0;

    const opts: uPlot.Options = {
      width: host.clientWidth,
      height: 440,
      legend: { show: false },
      padding: [22, 12, 0, 0],
      focus: { alpha: 0.18 },
      cursor: {
        y: false,
        focus: { prox: 12 },
        drag: { x: true, y: false, setScale: true },
        points: { show: false },
      },
      scales: {
        x: { time: false },
        // Leader on top: larger gaps go down.
        y: { dir: -1, range: () => [-0.5, top + Math.max(1, top * 0.04)] },
      },
      axes: [
        {
          stroke: muted,
          font,
          grid: { stroke: grid, width: 1 },
          ticks: { stroke: grid, width: 1, size: 6 },
          values: (_u, splits) => splits.map((v) => (Number.isInteger(v) ? `T${v}` : "")),
        },
        {
          stroke: muted,
          font,
          size: 56,
          grid: { stroke: grid, width: 1 },
          ticks: { show: false },
          values: (_u, splits) => splits.map((v) => (v === 0 ? "0" : `+${v}`)),
        },
      ],
      series: [
        {},
        ...drivers.map((d) => ({
          label: d.code,
          stroke: d.color,
          width: 1.6,
          dash: d.dashed ? [6, 4] : undefined,
          spanGaps: false,
          points: { show: false },
          show: !hiddenRef.current.has(d.id),
        })),
      ],
      hooks: {
        // Track status bands under the lines.
        drawAxes: [
          (u) => {
            const ctx = u.ctx;
            const { top: y0, height } = u.bbox;
            ctx.save();
            ctx.font = `${10 * devicePixelRatio}px ${mono}`;
            ctx.textBaseline = "top";
            for (const p of periods) {
              const s = PERIOD_STYLE[p.kind];
              const color = cssVar(s.color, "#FFB020");
              const x0 = u.valToPos(p.fromLap - 0.5, "x", true);
              const x1 = u.valToPos(p.toLap + 0.5, "x", true);
              ctx.fillStyle = rgba(color, 0.14);
              ctx.fillRect(x0, y0, x1 - x0, height);
              ctx.fillStyle = color;
              ctx.fillRect(x0, y0 - 14 * devicePixelRatio, x1 - x0, 3 * devicePixelRatio);
              ctx.fillText(s.label, x0 + 2 * devicePixelRatio, y0 - 10 * devicePixelRatio);
            }
            ctx.restore();
          },
        ],
        // Pit stops on top of the lines.
        draw: [
          (u) => {
            const ctx = u.ctx;
            ctx.save();
            ctx.beginPath();
            ctx.rect(u.bbox.left, u.bbox.top, u.bbox.width, u.bbox.height);
            ctx.clip();
            const r = 3.5 * devicePixelRatio;
            drivers.forEach((d, i) => {
              if (!u.series[i + 1].show) return;
              for (const lap of d.pitLaps) {
                const g = d.gaps[lap - 1];
                if (g == null) continue;
                const x = u.valToPos(lap, "x", true);
                const y = u.valToPos(g, "y", true);
                ctx.beginPath();
                ctx.arc(x, y, r, 0, Math.PI * 2);
                ctx.fillStyle = bg;
                ctx.fill();
                ctx.lineWidth = 1.5 * devicePixelRatio;
                ctx.strokeStyle = d.color;
                ctx.stroke();
              }
            });
            ctx.restore();
          },
        ],
        setCursor: [
          (u) => {
            const next = u.cursor.idx ?? null;
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => setIdx(next));
          },
        ],
      },
    };

    const u = new uPlot(opts, [laps, ...drivers.map((d) => d.gaps)], host);
    chartRef.current = u;
    const ro = new ResizeObserver(() => u.setSize({ width: host.clientWidth, height: u.height }));
    ro.observe(host);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      u.destroy();
      chartRef.current = null;
    };
  }, [laps, drivers, periods, cap]);

  const toggle = (i: number, id: string) => {
    const next = new Set(hidden);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    hiddenRef.current = next;
    setHidden(next);
    chartRef.current?.setSeries(i + 1, { show: !next.has(id) });
  };
  const focus = (i: number | null) => chartRef.current?.setSeries(i == null ? null : i + 1, { focus: i != null });

  const lapIdx = idx ?? laps.length - 1;
  const lap = laps[lapIdx];
  const order = drivers
    .map((d, i) => ({ d, i, g: d.gaps[lapIdx] }))
    .sort((a, b) => (a.g ?? Infinity) - (b.g ?? Infinity) || (a.d.position ?? 99) - (b.d.position ?? 99));

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted">
          Liderle fark (sn) · <span className="text-primary">●</span> pit · GA güvenlik aracı · SGA sanal güvenlik aracı · KB kırmızı bayrak
        </p>
        <Segmented label="Fark sınırı" value={cap} options={CAPS} onChange={setCap} />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_15rem] gap-4">
        <div
          ref={hostRef}
          role="img"
          aria-label={`Yarış hikayesi grafiği: ${drivers.length} pilotun liderle farkı, ${laps.length} tur`}
          className="select-none"
        />
        <div className="rounded-md bg-raised p-2">
          <p className="px-2 pb-1 font-mono text-[10px] uppercase tracking-widest text-muted">
            Tur {lap} · sıralama
          </p>
          <ol className="max-h-[400px] overflow-y-auto" onMouseLeave={() => focus(null)}>
            {order.map(({ d, i, g }, rank) => {
              const off = hidden.has(d.id);
              return (
                <li key={d.id}>
                  <button
                    type="button"
                    aria-pressed={!off}
                    aria-label={`${d.name}: ${fmtGap(g)}. Grafikte ${off ? "göster" : "gizle"}`}
                    onClick={() => toggle(i, d.id)}
                    onMouseEnter={() => !off && focus(i)}
                    onFocus={() => !off && focus(i)}
                    onBlur={() => focus(null)}
                    className={`grid min-h-[22px] w-full grid-cols-[1.5rem_1.25rem_1fr_auto] items-center gap-1.5 rounded px-2 text-left font-mono text-xs hover:bg-surface ${
                      off ? "opacity-40" : ""
                    }`}
                  >
                    <span className="text-right text-muted">{g == null ? "—" : rank + 1}</span>
                    <span aria-hidden className="w-4" style={{ borderTop: `2px ${d.dashed ? "dashed" : "solid"} ${d.color}` }} />
                    <span>
                      {d.code}
                      {d.pitLaps.includes(lap) && <span className="ml-1 text-amber">PIT</span>}
                    </span>
                    <span className="tabular-nums text-muted">{g == null ? (d.status ?? "—") : fmtGap(g)}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-widest text-muted">
        Yakınlaştırmak için sürükle · sıfırlamak için çift tıkla · listeden pilot gizle/göster
      </p>
    </div>
  );
}
