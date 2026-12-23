import type { Compound, Stint } from "./lib/race";

export const COMPOUND: Record<Compound, { label: string; short: string; bg: string; fg: string }> = {
  SOFT: { label: "Yumuşak", short: "S", bg: "var(--tyre-soft)", fg: "var(--bg-base)" },
  MEDIUM: { label: "Orta", short: "M", bg: "var(--tyre-medium)", fg: "var(--bg-base)" },
  HARD: { label: "Sert", short: "H", bg: "var(--tyre-hard)", fg: "var(--bg-base)" },
  INTERMEDIATE: { label: "Ara", short: "I", bg: "var(--tyre-inter)", fg: "var(--bg-base)" },
  WET: { label: "Yağmur", short: "W", bg: "var(--tyre-wet)", fg: "var(--text-primary)" },
  UNKNOWN: { label: "Bilinmiyor", short: "?", bg: "var(--bg-raised)", fg: "var(--text-muted)" },
};

// Stints started on used tyres get diagonal hatching (colour alone never carries meaning).
const USED_PATTERN = "repeating-linear-gradient(135deg, rgba(0,0,0,0.22) 0 3px, transparent 3px 7px)";

/** One car's stints along the race laps; fills a positioned parent. */
export function StintBar({ stints, laps, label }: { stints: Stint[]; laps: number; label: string }) {
  const pct = (lap: number) => `${(lap / laps) * 100}%`;
  return (
    <ul aria-label={label}>
      {stints.map((s, i) => {
        const c = COMPOUND[s.compound];
        const n = s.toLap - s.fromLap + 1;
        const age = s.ageAtStart ? `${s.ageAtStart} tur kullanılmış` : "yeni";
        const text = `${c.label}, tur ${s.fromLap}–${s.toLap} (${n} tur, ${age})`;
        return (
          <li
            key={i}
            title={text}
            className="absolute inset-y-0 flex items-center overflow-hidden rounded-sm border-r-2 border-surface px-1.5 font-mono text-[10px] font-medium"
            style={{
              left: pct(s.fromLap - 1),
              width: pct(n),
              background: c.bg,
              color: c.fg,
              backgroundImage: s.ageAtStart ? USED_PATTERN : undefined,
            }}
          >
            <span aria-hidden>
              {c.short}
              {n >= 6 && ` ${n}`}
            </span>
            <span className="sr-only">{text}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** Legend of the compounds in use. */
export function CompoundLegend({ used }: { used: Set<Compound> }) {
  return (
    <ul className="flex flex-wrap gap-4 font-mono text-[11px] uppercase tracking-widest text-muted" aria-label="Lastik türleri">
      {(Object.keys(COMPOUND) as Compound[])
        .filter((c) => used.has(c))
        .map((c) => (
          <li key={c} className="flex items-center gap-1.5">
            <span aria-hidden className="inline-block size-3 rounded-full" style={{ background: COMPOUND[c].bg }} />
            {COMPOUND[c].label}
          </li>
        ))}
    </ul>
  );
}
