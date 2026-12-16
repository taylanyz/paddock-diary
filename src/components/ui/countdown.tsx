"use client";

import { useEffect, useState } from "react";

type CountdownProps = {
  /** ISO time of the target (e.g. race start). */
  target: string;
  label?: string;
  size?: "md" | "lg";
};

const UNITS = [
  { key: "d", label: "Gün", ms: 86_400_000 },
  { key: "h", label: "Saat", ms: 3_600_000 },
  { key: "m", label: "Dakika", ms: 60_000 },
] as const;

function parts(diff: number) {
  let rest = Math.max(0, diff);
  return UNITS.map((u) => {
    const v = Math.floor(rest / u.ms);
    rest -= v * u.ms;
    return { ...u, value: v };
  });
}

/** Days / hours / minutes to a session start, refreshed every 20 s. */
export function Countdown({ target, label = "Yarış startına kadar", size = "md" }: CountdownProps) {
  const t = Date.parse(target);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 20_000);
    return () => clearInterval(id);
  }, []);

  const values = now == null ? null : parts(t - now);
  const box = size === "lg" ? "min-w-20 px-4 py-3" : "min-w-16 px-3 py-2";
  const num = size === "lg" ? "text-5xl" : "text-3xl";

  return (
    <div className="flex flex-wrap items-center gap-2.5" role="timer" aria-label={label}>
      {(values ?? UNITS.map((u) => ({ ...u, value: null as number | null }))).map((p) => (
        <div key={p.key} className={`rounded-lg border border-subtle bg-surface ${box}`}>
          <div className={`font-display font-bold leading-none tabular-nums ${num}`}>
            {p.value == null ? "–" : String(p.value).padStart(2, "0")}
          </div>
          <div className="mt-1 font-mono text-[10px] uppercase tracking-widest text-muted">{p.label}</div>
        </div>
      ))}
      <span className="pl-1 text-sm text-muted">{label}</span>
    </div>
  );
}
