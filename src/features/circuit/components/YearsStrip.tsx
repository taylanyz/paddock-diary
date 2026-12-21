import { missingYears, type YearCell } from "../lib/history";

/**
 * §4.3 item 3: one cell per year since the first race; held years filled,
 * gaps empty (Bahrain 2011). Decade labels under the strip.
 */
export function YearsStrip({ strip, races }: { strip: YearCell[]; races: number }) {
  if (strip.length === 0) return <p className="text-muted">Bu pistte henüz yarış düzenlenmedi.</p>;
  const first = strip[0].year;
  const gaps = missingYears(strip);

  return (
    <div className="rounded-xl border border-subtle bg-surface p-6">
      <p className="font-display text-2xl font-bold uppercase">
        {first} yılından beri takvimde · <span className="text-amber">{races}</span> kez düzenlendi
      </p>
      {races <= 2 && (
        <p className="mt-1 text-sm text-muted">
          {races === 1 ? "Henüz tek yarış düzenlendi." : "Henüz iki yarış düzenlendi."} Geçmiş biriktikçe bu bölüm dolacak.
        </p>
      )}
      <ol className="mt-5 flex items-end gap-[3px]" aria-label={`${first}–${strip.at(-1)!.year} yılları`}>
        {strip.map((c) => {
          const label = c.year % 10 === 0 || c.year === first || c.year === strip.at(-1)!.year;
          return (
            <li key={c.year} className="flex min-w-0 max-w-6 flex-1 flex-col items-center gap-1.5" title={`${c.year}: ${c.held ? "düzenlendi" : "düzenlenmedi"}`}>
              <span
                aria-hidden
                className={`h-9 w-full rounded-[2px] ${c.held ? "bg-teal" : "border border-dashed border-muted/60"}`}
              />
              <span className="sr-only">
                {c.year}: {c.held ? "düzenlendi" : "düzenlenmedi"}
              </span>
              <span aria-hidden className={`h-3 font-mono text-[10px] leading-none text-muted ${label ? "" : "invisible"}`}>
                {label ? `'${String(c.year).slice(2)}` : "·"}
              </span>
            </li>
          );
        })}
      </ol>
      <div className="mt-4 flex flex-wrap items-center gap-5 font-mono text-[11px] uppercase tracking-widest text-muted">
        <span className="flex items-center gap-2">
          <span aria-hidden className="h-3 w-2 rounded-[2px] bg-teal" /> Düzenlendi
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden className="h-3 w-2 rounded-[2px] border border-dashed border-muted/60" /> Takvimde yok
        </span>
        {gaps.length > 0 && gaps.length <= 12 && <span className="normal-case tracking-normal">Boş yıllar: {gaps.join(", ")}</span>}
        {gaps.length > 12 && <span className="normal-case tracking-normal">{gaps.length} yıl takvimde yoktu</span>}
      </div>
    </div>
  );
}
