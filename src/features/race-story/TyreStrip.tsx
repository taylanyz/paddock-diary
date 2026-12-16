import type { Compound } from "./lib/race";
import type { RaceDriver } from "./server";

const COMPOUND: Record<Compound, { label: string; short: string; bg: string; fg: string }> = {
  SOFT: { label: "Yumuşak", short: "S", bg: "var(--tyre-soft)", fg: "var(--bg-base)" },
  MEDIUM: { label: "Orta", short: "M", bg: "var(--tyre-medium)", fg: "var(--bg-base)" },
  HARD: { label: "Sert", short: "H", bg: "var(--tyre-hard)", fg: "var(--bg-base)" },
  INTERMEDIATE: { label: "Ara", short: "I", bg: "var(--tyre-inter)", fg: "var(--bg-base)" },
  WET: { label: "Yağmur", short: "W", bg: "var(--tyre-wet)", fg: "var(--text-primary)" },
  UNKNOWN: { label: "Bilinmiyor", short: "?", bg: "var(--bg-raised)", fg: "var(--text-muted)" },
};

// Stints started on used tyres get diagonal hatching (colour alone never carries meaning).
const USED_PATTERN = "repeating-linear-gradient(135deg, rgba(0,0,0,0.22) 0 3px, transparent 3px 7px)";

/** Lastik şeridi: each driver's stints as coloured bars along the race laps. */
export function TyreStrip({ drivers, laps }: { drivers: RaceDriver[]; laps: number }) {
  const used = new Set(drivers.flatMap((d) => d.stints.map((s) => s.compound)));
  const ticks = Array.from({ length: Math.floor(laps / 10) + 1 }, (_, i) => i * 10).filter((t) => t > 0 && t < laps);
  const pct = (lap: number) => `${(lap / laps) * 100}%`;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted">Lastik şeridi · {laps} tur</p>
        <ul className="flex gap-4 font-mono text-[11px] uppercase tracking-widest text-muted" aria-label="Lastik türleri">
          {(Object.keys(COMPOUND) as Compound[])
            .filter((c) => used.has(c))
            .map((c) => (
              <li key={c} className="flex items-center gap-1.5">
                <span aria-hidden className="inline-block size-3 rounded-full" style={{ background: COMPOUND[c].bg }} />
                {COMPOUND[c].label}
              </li>
            ))}
        </ul>
      </div>

      <ol className="space-y-1" aria-label="Pilotların lastik stint'leri, bitiş sırasına göre">
        {drivers.map((d) => (
          <li key={d.id} className="grid grid-cols-[2.5rem_4.5rem_1fr] items-center gap-2">
            <span className="text-right font-mono text-xs text-muted">{d.position ?? "—"}</span>
            <span className="flex items-center gap-1.5 font-mono text-xs">
              <span aria-hidden className="h-3.5 w-1 rounded-sm" style={{ background: d.color }} />
              {d.code}
            </span>
            <div className="relative h-5 rounded-sm bg-raised">
              {ticks.map((t) => (
                <span key={t} aria-hidden className="absolute inset-y-0 w-px bg-bg/60" style={{ left: pct(t) }} />
              ))}
              {d.stints.length === 0 && (
                <span className="absolute inset-0 flex items-center px-2 font-mono text-[10px] text-muted">veri yok</span>
              )}
              <ul aria-label={`${d.code} stint'leri`}>
                {d.stints.map((s, i) => {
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
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-1 grid grid-cols-[2.5rem_4.5rem_1fr] gap-2" aria-hidden>
        <span />
        <span />
        <div className="relative h-4 font-mono text-[10px] text-muted">
          <span className="absolute left-0">1</span>
          {ticks.map((t) => (
            <span key={t} className="absolute -translate-x-1/2" style={{ left: pct(t) }}>
              {t}
            </span>
          ))}
          <span className="absolute right-0">{laps}</span>
        </div>
      </div>
      <p className="mt-2 font-mono text-[10px] text-muted">Taralı: kullanılmış lastikle başlanan stint. Sayı: stint uzunluğu (tur).</p>
    </div>
  );
}
