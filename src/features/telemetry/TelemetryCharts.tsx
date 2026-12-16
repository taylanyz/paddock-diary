"use client";

import { useEffect, useId, useRef, useState } from "react";
import uPlot from "uplot";
import "uplot/dist/uPlot.min.css";
import type { AlignedLaps } from "./lib/trace";

export type ChartDriver = { code: string; color: string; dashed: boolean };

type PanelKey = "speed" | "throttle" | "brake" | "gear" | "delta";

const PANELS: { key: PanelKey; label: string; unit: string; height: number }[] = [
  { key: "speed", label: "Hız", unit: "km/sa", height: 240 },
  { key: "throttle", label: "Gaz", unit: "%", height: 120 },
  { key: "brake", label: "Fren", unit: "", height: 78 },
  { key: "gear", label: "Vites", unit: "", height: 110 },
  { key: "delta", label: "Fark", unit: "sn", height: 140 },
];

const Y_AXIS_WIDTH = 56;

function cssVar(name: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

/** "#E8002D" → "rgba(232,0,45,a)" for area fills. */
function alpha(hex: string, a: number) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/**
 * Five stacked uPlot charts on one distance axis: speed, throttle, brake,
 * gear and the running time delta. Cursor and zoom are shared: hover any chart
 * to read all values, drag to zoom into a corner, double-click to reset.
 */
export function TelemetryCharts({ data, drivers }: { data: AlignedLaps; drivers: [ChartDriver, ChartDriver] }) {
  const syncKey = useId();
  const hostRefs = useRef<(HTMLDivElement | null)[]>([]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState<number | null>(null);
  // Remember which data set is zoomed, so a new lap starts unzoomed.
  const [zoomedData, setZoomedData] = useState<AlignedLaps | null>(null);
  const zoomed = zoomedData === data;
  const chartsRef = useRef<uPlot[]>([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const muted = cssVar("--text-muted", "#9A9FAB");
    const grid = cssVar("--border-subtle", "#2A2E37");
    const text = cssVar("--text-primary", "#F4F2EE");
    const mono = getComputedStyle(document.body).getPropertyValue("--font-data").trim() || "monospace";
    const font = `11px ${mono}`;
    const [A, B] = drivers;
    const dash = (d: ChartDriver) => (d.dashed ? [6, 4] : undefined);
    const stepped = uPlot.paths.stepped!({ align: 1 });

    let syncing = false;
    let raf = 0;
    const charts: uPlot[] = [];
    const width = wrap.clientWidth;

    const xAxis = (last: boolean): uPlot.Axis => ({
      stroke: muted,
      font,
      grid: { stroke: grid, width: 1 },
      ticks: { stroke: grid, width: 1, size: last ? 6 : 0 },
      size: last ? 32 : 2,
      values: last ? (_u, splits) => splits.map((v) => `${(v / 1000).toFixed(1)} km`) : (_u, splits) => splits.map(() => ""),
    });
    const yAxis = (values?: uPlot.Axis["values"], splits?: uPlot.Axis["splits"]): uPlot.Axis => ({
      stroke: muted,
      font,
      size: Y_AXIS_WIDTH,
      grid: { stroke: grid, width: 1 },
      ticks: { show: false },
      values,
      splits,
    });

    const panelSeries: Record<PanelKey, { series: uPlot.Series[]; data: number[][]; y: uPlot.Scale; axis: uPlot.Axis }> = {
      speed: {
        series: [
          { stroke: A.color, width: 1.75, dash: dash(A) },
          { stroke: B.color, width: 1.75, dash: dash(B) },
        ],
        data: [data.a.speed, data.b.speed],
        y: { auto: true },
        axis: yAxis(),
      },
      throttle: {
        series: [
          { stroke: A.color, width: 1.5, dash: dash(A) },
          { stroke: B.color, width: 1.5, dash: dash(B) },
        ],
        data: [data.a.throttle, data.b.throttle],
        y: { range: [-5, 105] },
        axis: yAxis(undefined, () => [0, 50, 100]),
      },
      // Two lanes: A on top (1.1–2), B below (0–0.9), so overlaps stay readable.
      brake: {
        series: [
          { stroke: A.color, fill: alpha(A.color, 0.55), width: 1, paths: stepped, fillTo: 1.1 },
          { stroke: B.color, fill: alpha(B.color, 0.55), width: 1, paths: stepped, fillTo: 0, dash: dash(B) },
        ],
        data: [data.a.brake.map((v) => (v ? 2 : 1.1)), data.b.brake.map((v) => (v ? 0.9 : 0))],
        y: { range: [0, 2] },
        axis: yAxis(
          (_u, splits) => splits.map((s) => (s > 1 ? A.code : B.code)),
          () => [0.45, 1.55],
        ),
      },
      gear: {
        series: [
          { stroke: A.color, width: 1.5, paths: stepped, dash: dash(A) },
          { stroke: B.color, width: 1.5, paths: stepped, dash: dash(B) },
        ],
        data: [data.a.gear, data.b.gear],
        y: { range: [0.5, 8.5] },
        axis: yAxis(undefined, () => [1, 3, 5, 7]),
      },
      delta: {
        // Area above zero in A's colour (A ahead), below zero in B's, line on top.
        series: [
          { stroke: "transparent", width: 0, fill: alpha(A.color, 0.25), fillTo: 0 },
          { stroke: "transparent", width: 0, fill: alpha(B.color, 0.25), fillTo: 0 },
          { stroke: muted, width: 1, dash: [2, 4] },
          { stroke: text, width: 1.75 },
        ],
        data: [data.delta.map((v) => Math.max(0, v)), data.delta.map((v) => Math.min(0, v)), data.x.map(() => 0), data.delta],
        y: {
          auto: true,
          range: (_u, min, max) => {
            const pad = Math.max(0.05, (max - min) * 0.1);
            return [Math.min(0, min) - pad, Math.max(0, max) + pad];
          },
        },
        axis: yAxis((_u, splits) => splits.map((v) => `${v > 0 ? "+" : ""}${v.toFixed(2)}`)),
      },
    };

    PANELS.forEach((p, i) => {
      const host = hostRefs.current[i];
      if (!host) return;
      const cfg = panelSeries[p.key];
      const last = i === PANELS.length - 1;
      const opts: uPlot.Options = {
        width,
        height: p.height,
        legend: { show: false },
        padding: [20, 8, 0, 0],
        cursor: {
          sync: { key: syncKey, setSeries: false },
          y: false,
          drag: { x: true, y: false, setScale: true },
          points: { size: 6, fill: (u, s) => u.series[s].stroke as string },
        },
        select: { show: true, left: 0, top: 0, width: 0, height: 0 },
        scales: { x: { time: false }, y: cfg.y },
        axes: [xAxis(last), cfg.axis],
        series: [{}, ...cfg.series.map((s) => ({ points: { show: false }, ...s }))],
        hooks: {
          setCursor: [
            (u) => {
              const next = u.cursor.idx ?? null;
              cancelAnimationFrame(raf);
              raf = requestAnimationFrame(() => setIdx(next));
            },
          ],
          setScale: [
            (u, key) => {
              if (key !== "x" || syncing) return;
              syncing = true;
              const { min, max } = u.scales.x;
              if (min != null && max != null) {
                for (const other of charts) if (other !== u) other.setScale("x", { min, max });
                setZoomedData(min > data.x[0] + 1 || max < data.x[data.x.length - 1] - 1 ? data : null);
              }
              syncing = false;
            },
          ],
        },
      };
      charts.push(new uPlot(opts, [data.x, ...cfg.data], host));
    });
    chartsRef.current = charts;

    const ro = new ResizeObserver(() => {
      const w = wrap.clientWidth;
      for (const c of charts) c.setSize({ width: w, height: c.height });
    });
    ro.observe(wrap);

    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      for (const c of charts) c.destroy();
      chartsRef.current = [];
    };
  }, [data, drivers, syncKey]);

  const resetZoom = () => {
    const [first] = chartsRef.current;
    first?.setScale("x", { min: data.x[0], max: data.x[data.x.length - 1] });
  };

  return (
    <div>
      <Readout data={data} drivers={drivers} idx={idx} />
      <div ref={wrapRef} className="relative mt-3 select-none">
        {PANELS.map((p, i) => (
          <div key={p.key} className="relative border-t border-subtle first:border-t-0">
            <p className="pointer-events-none absolute left-[64px] top-1 z-10 font-mono text-[10px] uppercase tracking-widest text-muted">
              {p.label}
              {p.unit && ` · ${p.unit}`}
              {p.key === "delta" && ` · + ise ${drivers[0].code} önde`}
            </p>
            <div
              ref={(el) => {
                hostRefs.current[i] = el;
              }}
              role="img"
              aria-label={`${p.label} grafiği, ${drivers[0].code} ve ${drivers[1].code}`}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-muted">
        <span>Yakınlaştırmak için sürükle · sıfırlamak için çift tıkla</span>
        {zoomed && (
          <button type="button" onClick={resetZoom} className="min-h-11 px-3 text-amber hover:text-primary">
            Yakınlaştırmayı sıfırla
          </button>
        )}
      </div>
    </div>
  );
}

function Readout({ data, drivers, idx }: { data: AlignedLaps; drivers: [ChartDriver, ChartDriver]; idx: number | null }) {
  const i = idx ?? null;
  const rows = [
    { d: drivers[0], s: data.a },
    { d: drivers[1], s: data.b },
  ];
  const cell = "px-3 py-1.5 text-right tabular-nums";
  const delta = i != null ? data.delta[i] : null;

  return (
    <div className="flex items-stretch gap-4">
      <div className="flex min-w-32 flex-col justify-center rounded-md bg-raised px-4 py-2">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted">Mesafe</span>
        <span className="font-display text-2xl font-bold">{i != null ? `${Math.round(data.x[i])} m` : "—"}</span>
      </div>
      <table className="flex-1 rounded-md bg-raised font-mono text-sm">
        <caption className="sr-only">İmleç konumundaki değerler</caption>
        <thead>
          <tr className="text-[10px] uppercase tracking-widest text-muted">
            <th scope="col" className="px-3 py-1.5 text-left font-normal">Pilot</th>
            <th scope="col" className={`${cell} font-normal`}>Hız</th>
            <th scope="col" className={`${cell} font-normal`}>Gaz</th>
            <th scope="col" className={`${cell} font-normal`}>Fren</th>
            <th scope="col" className={`${cell} font-normal`}>Vites</th>
            <th scope="col" className={`${cell} font-normal`}>Süre</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ d, s }) => (
            <tr key={d.code + (d.dashed ? "-b" : "")}>
              <th scope="row" className="px-3 py-1.5 text-left font-medium">
                <span
                  aria-hidden
                  className="mr-2 inline-block w-4 align-middle"
                  style={{ borderTop: `3px ${d.dashed ? "dashed" : "solid"} ${d.color}` }}
                />
                {d.code}
              </th>
              <td className={cell}>{i != null ? `${Math.round(s.speed[i])} km/sa` : "—"}</td>
              <td className={cell}>{i != null ? `${Math.round(s.throttle[i])}%` : "—"}</td>
              <td className={cell}>{i != null ? (s.brake[i] ? "AÇIK" : "—") : "—"}</td>
              <td className={cell}>{i != null ? s.gear[i] : "—"}</td>
              <td className={cell}>{i != null ? `${s.t[i].toFixed(3)} sn` : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex min-w-36 flex-col justify-center rounded-md bg-raised px-4 py-2">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted">Fark</span>
        <span className="font-display text-2xl font-bold tabular-nums">
          {delta != null ? `${delta > 0 ? "+" : delta < 0 ? "−" : ""}${Math.abs(delta).toFixed(3)}` : "—"}
        </span>
        <span className="font-mono text-[10px] text-muted">
          {delta == null || delta === 0 ? "" : delta > 0 ? `${drivers[0].code} önde` : `${drivers[1].code} önde`}
        </span>
      </div>
    </div>
  );
}
