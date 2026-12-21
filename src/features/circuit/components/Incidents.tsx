import type { ReactNode } from "react";
import type { IncidentType, IncidentYear } from "../lib/history";

/** §8.3 event colours, always with an icon and a label. */
const TYPES: Record<IncidentType, { label: string; color: string; icon: ReactNode }> = {
  red: {
    label: "Kırmızı bayrak",
    color: "var(--event-red-flag)",
    icon: <path d="M5 21V4m0 0h11l-2 4 2 4H5" />,
  },
  sc: {
    label: "Güvenlik aracı",
    color: "var(--event-sc)",
    icon: <path d="M3 15h18M5 15l2-5h10l2 5M7 18.5a1.5 1.5 0 1 0 0-3m10 3a1.5 1.5 0 1 0 0-3" />,
  },
  vsc: {
    label: "Sanal güvenlik aracı",
    color: "var(--event-vsc)",
    icon: <path d="M4 6l8 13 8-13" />,
  },
  penalty: {
    label: "Ceza",
    color: "var(--event-penalty)",
    icon: <path d="M12 3v10m0 4v.5M4 21h16L12 3z" />,
  },
  crash: {
    label: "Kaza",
    color: "var(--event-crash)",
    icon: <path d="M12 2l2 6 6-2-4 5 5 4-7-1-2 7-2-7-7 1 5-4-4-5 6 2z" />,
  },
  dnf: {
    label: "Yarış dışı",
    color: "var(--event-dnf)",
    icon: <path d="M6 6l12 12M18 6L6 18" />,
  },
};

function TypeBadge({ type, fixed = true }: { type: IncidentType; fixed?: boolean }) {
  const t = TYPES[type];
  return (
    <span className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap font-mono text-[11px] uppercase tracking-widest ${fixed ? "w-56" : ""}`} style={{ color: t.color }}>
      <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        {t.icon}
      </svg>
      {t.label}
    </span>
  );
}

/** §4.3 item 7: timeline grouped by year, newest first. */
export function Incidents({ years }: { years: IncidentYear[] }) {
  if (years.length === 0) {
    return <p className="rounded-xl border border-dashed border-subtle p-6 text-muted">Bu pist için olay verisi yok.</p>;
  }
  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Olay türleri">
        {(Object.keys(TYPES) as IncidentType[]).map((t) => (
          <li key={t}>
            <TypeBadge type={t} fixed={false} />
          </li>
        ))}
      </ul>
      {years.map((y) => (
        <article key={`${y.year}-${y.round}`} className="rounded-xl border border-subtle bg-surface p-5" aria-labelledby={`olay-${y.year}-${y.round}`}>
          <header className="mb-3 flex flex-wrap items-baseline justify-between gap-3">
            <h3 id={`olay-${y.year}-${y.round}`} className="font-display text-2xl font-bold uppercase">
              {y.year} <span className="text-base font-medium normal-case text-muted" lang="en">{y.raceName}</span>
            </h3>
            <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
              {y.detail === "detailed" ? "Yarış kontrolü (OpenF1) + sonuçlar" : "Yalnızca yarış dışı kalanlar (Jolpica)"}
            </p>
          </header>
          {y.incidents.length === 0 ? (
            <p className="text-sm text-muted">
              {y.detail === "detailed" ? "Kayda geçen olay yok." : "Yarışı bitirmeyen pilot yok."}
            </p>
          ) : (
            <ol className="divide-y divide-subtle">
              {y.incidents.map((i, n) => (
                <li key={n} className="flex min-h-11 items-center gap-4 py-2 text-sm">
                  <span className="w-14 shrink-0 font-mono text-muted">{i.lap != null ? `Tur ${i.lap}` : "—"}</span>
                  <TypeBadge type={i.type} />
                  {i.drivers.length > 0 && (
                    <span lang="en" className="w-24 shrink-0 font-mono uppercase">
                      {i.drivers.join(", ")}
                    </span>
                  )}
                  <span className="min-w-0 flex-1 text-muted">{i.text}</span>
                </li>
              ))}
            </ol>
          )}
        </article>
      ))}
    </div>
  );
}
