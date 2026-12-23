"use client";

import { useId, useState } from "react";
import { axisLimit, formatGap } from "../lib/pace";

export type GapBar = {
  key: string;
  round: number;
  /** race week name */
  name: string;
  mate: string;
  /** ms, positive = the driver was faster; null = no comparison */
  gapMs: number | null;
  /** e.g. "Q3" or "46 ortak tur" */
  detail: string | null;
};

const W = 620;
const H = 244;
const PAD = { top: 20, right: 12, bottom: 42, left: 48 };
const MID = PAD.top + (H - PAD.top - PAD.bottom) / 2;
const HALF = (H - PAD.top - PAD.bottom) / 2;

/**
 * Gap to the teammate per round: bars above the line = faster, below = slower,
 * so direction carries the meaning and colour only repeats it. The table under
 * the charts is the text view.
 */
export function GapChart({ title, driver, bars }: { title: string; driver: string; bars: GapBar[] }) {
  const id = useId();
  const [hover, setHover] = useState<number | null>(null);
  const limit = axisLimit(bars.flatMap((b) => (b.gapMs == null ? [] : [b.gapMs])));
  const slot = (W - PAD.left - PAD.right) / Math.max(1, bars.length);
  const width = Math.min(20, Math.max(2, slot - 4));
  const cx = (i: number) => PAD.left + slot * (i + 0.5);
  const active = hover == null ? null : bars[hover];

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    setHover(Math.min(bars.length - 1, Math.max(0, Math.floor((px - PAD.left) / slot))));
  };

  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <figcaption id={`${id}-t`} className="font-mono text-[11px] uppercase tracking-widest text-muted">
        {title}
      </figcaption>
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full"
          role="img"
          aria-labelledby={`${id}-t`}
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
        >
          {[1, 0.5, 0, -0.5, -1].map((f) => (
            <g key={f}>
              <line
                x1={PAD.left}
                x2={W - PAD.right}
                y1={MID - f * HALF}
                y2={MID - f * HALF}
                stroke={f === 0 ? "var(--text-muted)" : "var(--border-subtle)"}
                strokeWidth="1"
              />
              <text x={PAD.left - 8} y={MID - f * HALF + 4} textAnchor="end" className="fill-[var(--text-muted)] font-mono text-[10px]">
                {(Math.abs(f * limit) / 1000).toString().replace(".", ",")}
              </text>
            </g>
          ))}
          {active && <rect x={PAD.left + slot * hover!} y={PAD.top} width={slot} height={HALF * 2} fill="var(--bg-raised)" />}
          {bars.map((b, i) => {
            if (b.gapMs == null) {
              return (
                <text key={b.key} x={cx(i)} y={MID + 4} textAnchor="middle" className="fill-[var(--text-muted)] font-mono text-[10px]">
                  ×
                </text>
              );
            }
            const up = b.gapMs >= 0;
            const cut = Math.abs(b.gapMs) > limit;
            const h = Math.max(1, (Math.min(limit, Math.abs(b.gapMs)) / limit) * HALF);
            const r = Math.min(4, h, width / 2);
            const x0 = cx(i) - width / 2;
            const x1 = cx(i) + width / 2;
            const s = up ? -1 : 1;
            const end = MID + s * h;
            return (
              <g key={b.key}>
                <path
                  d={`M${x0},${MID}V${end - s * r}Q${x0},${end} ${x0 + r},${end}H${x1 - r}Q${x1},${end} ${x1},${end - s * r}V${MID}Z`}
                  fill={up ? "var(--accent-teal)" : "var(--accent-amber)"}
                />
                {cut && (
                  <text x={cx(i)} y={up ? end - 6 : end + 14} textAnchor="middle" className="fill-[var(--text-primary)] font-mono text-[10px]">
                    {up ? "↑" : "↓"}
                    {(Math.abs(b.gapMs) / 1000).toFixed(1).replace(".", ",")}
                  </text>
                )}
              </g>
            );
          })}
          {bars.map((b, i) =>
            i % 3 === 0 || i === bars.length - 1 ? (
              <text key={b.key} x={cx(i)} y={H - 4} textAnchor="middle" className="fill-[var(--text-muted)] font-mono text-[10px]">
                {b.round}
              </text>
            ) : null,
          )}
        </svg>
        {active && (
          <div
            role="status"
            className="pointer-events-none absolute top-2 z-10 rounded-md border border-subtle bg-raised px-3 py-2 text-xs shadow-lg"
            style={{
              left: `${(cx(hover!) / W) * 100}%`,
              transform: cx(hover!) > W / 2 ? "translateX(calc(-100% - 14px))" : "translateX(14px)",
            }}
          >
            <p className="whitespace-nowrap font-mono text-muted">
              Tur {active.round} · <span lang="en">{active.name}</span>
            </p>
            <p className="mt-1 whitespace-nowrap text-primary">
              {active.gapMs == null
                ? "Karşılaştırma yok"
                : active.gapMs === 0
                  ? "Aynı süre"
                  : `${active.gapMs > 0 ? driver : active.mate} ${formatGap(active.gapMs)} sn hızlı`}
            </p>
            {active.detail && <p className="text-muted">{active.detail}</p>}
          </div>
        )}
      </div>
    </figure>
  );
}
