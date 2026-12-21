import type { Outcome } from "../lib/scoring";
import type { PredictionDriver } from "../queries";

/** Colour + icon + text for each outcome; colour never carries meaning alone (CLAUDE.md §8.3). */
export const OUTCOME_STYLE: Record<Outcome, { icon: string; label: string; short: string; className: string }> = {
  hit: {
    icon: "✓",
    label: "Bildin",
    short: "isabet",
    className: "text-teal border-teal/60 bg-teal/10",
  },
  partial: {
    icon: "≈",
    label: "Podyumda, yanlış sıra",
    short: "yarım",
    className: "text-amber border-amber/60 bg-amber/10",
  },
  miss: {
    icon: "✕",
    label: "Tutmadı",
    short: "ıska",
    className: "text-muted border-subtle bg-raised",
  },
  pending: {
    icon: "…",
    label: "Sonuç bekleniyor",
    short: "bekliyor",
    className: "text-muted border-subtle border-dashed",
  },
  empty: {
    icon: "–",
    label: "Tahmin yok",
    short: "yok",
    className: "text-muted border-subtle border-dashed",
  },
};

export function OutcomeBadge({ outcome, compact = false }: { outcome: Outcome; compact?: boolean }) {
  const s = OUTCOME_STYLE[outcome];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider ${s.className}`}
    >
      <span aria-hidden>{s.icon}</span>
      {compact ? <span className="sr-only">{s.label}</span> : s.label}
    </span>
  );
}

export function DriverName({ driver, fallback = "—" }: { driver: PredictionDriver | undefined; fallback?: string }) {
  if (!driver) return <span className="text-muted">{fallback}</span>;
  const color = driver.teamColorHex ? `#${driver.teamColorHex.replace(/^#/, "")}` : "var(--border-subtle)";
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <span aria-hidden className="h-4 w-1 shrink-0 rounded-full" style={{ background: color }} />
      <span lang="en" className="truncate uppercase" title={`${driver.firstName} ${driver.lastName}`}>
        {driver.lastName}
      </span>
    </span>
  );
}

export function LateTag() {
  return (
    <span
      className="whitespace-nowrap rounded border border-subtle px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted"
      title="Seans başladıktan sonra girildi; isabet oranına sayılmaz."
    >
      sonradan girildi
    </span>
  );
}
