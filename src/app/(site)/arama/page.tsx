import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { buttonClass, SectionHeading } from "@/components/ui";
import { handHeading, paperSection } from "@/features/diary/components/styles";
import { NoteHitCard } from "@/features/search/components/NoteHitCard";
import { searchTerms } from "@/features/search/lib/text";
import {
  getSearchOptions,
  hasAnyFilter,
  parseSearchParams,
  searchNotes,
  WEEKEND_SESSION,
  type SearchFilters,
} from "@/features/search/queries";
import { SESSION_LABELS, SESSION_ORDER } from "@/server/queries/format";

export const metadata = { title: "Notlarımda ara · Padok Günlüğü" };

type SP = PageProps<"/arama">["searchParams"];

export default function SearchPage({ searchParams }: PageProps<"/arama">) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 pt-10">
      <SectionHeading as="h1" eyebrow="Etiket ve arama" title="Notlarımda ara" />
      <Suspense fallback={<div aria-busy className="h-48 animate-pulse rounded-2xl bg-surface" />}>
        <SearchContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const field = "flex flex-col gap-1.5";
const labelCls = "font-mono text-[11px] uppercase tracking-widest text-muted";
const control =
  "min-h-11 rounded-md border border-subtle bg-raised px-3 text-[15px] text-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber";

async function SearchContent({ searchParams }: { searchParams: SP }) {
  await connection();
  const filters = parseSearchParams(await searchParams);
  const [options, hits] = await Promise.all([getSearchOptions(), searchNotes(filters)]);
  const terms = searchTerms(filters.q);
  const active = hasAnyFilter(filters);

  return (
    <>
      <SearchForm filters={filters} options={options} />

      <section aria-labelledby="sonuclar" className={`${paperSection} flex flex-col gap-4`}>
        <header className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="sonuclar" className={handHeading}>
            {active ? "Bulunan notlar" : "Tüm notlarım"}
          </h2>
          <p className="font-mono text-[11px] uppercase tracking-widest text-ink/75" aria-live="polite">
            {hits.length} not
          </p>
        </header>
        {hits.length === 0 ? (
          <p className="font-serif text-lg italic text-ink/80">
            {active ? "Aramana uyan not yok." : "Henüz not yazmamışsın."}
          </p>
        ) : (
          <ol className="flex flex-col gap-3">
            {hits.map((hit) => (
              <li key={hit.id}>
                <NoteHitCard hit={hit} terms={terms} />
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}

function SearchForm({
  filters,
  options,
}: {
  filters: SearchFilters;
  options: Awaited<ReturnType<typeof getSearchOptions>>;
}) {
  return (
    <form
      action="/arama"
      method="get"
      role="search"
      aria-label="Notlarda ara"
      className="flex flex-col gap-4 rounded-2xl border border-subtle bg-surface p-5"
    >
      <div className="flex flex-wrap items-end gap-3">
        <div className={`${field} min-w-72 flex-1`}>
          <label htmlFor="q" className={labelCls}>
            Ne aramıştın?
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={filters.q}
            placeholder="ör. strateji, start, yağmur"
            maxLength={200}
            className={control}
          />
        </div>
        <button type="submit" className={buttonClass("primary")}>
          Ara
        </button>
        <Link href="/arama" className={buttonClass("secondary")}>
          Temizle
        </Link>
      </div>

      <fieldset className="grid grid-cols-2 gap-3 lg:grid-cols-5 lg:items-end">
        <legend className="sr-only">Filtreler</legend>
        <div className={field}>
          <label htmlFor="pilot" className={labelCls}>
            Pilot
          </label>
          <select id="pilot" name="pilot" defaultValue={filters.driverId ?? ""} className={control}>
            <option value="">Tümü</option>
            {options.drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        <div className={field}>
          <label htmlFor="takim" className={labelCls}>
            Takım
          </label>
          <select id="takim" name="takim" defaultValue={filters.teamId ?? ""} className={control}>
            <option value="">Tümü</option>
            {options.teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
        <div className={field}>
          <label htmlFor="sezon" className={labelCls}>
            Sezon
          </label>
          <select id="sezon" name="sezon" defaultValue={filters.year?.toString() ?? ""} className={control}>
            <option value="">Tümü</option>
            {options.years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
        <div className={field}>
          <label htmlFor="seans" className={labelCls}>
            Seans
          </label>
          <select id="seans" name="seans" defaultValue={filters.session ?? ""} className={control}>
            <option value="">Tümü</option>
            {SESSION_ORDER.map((t) => (
              <option key={t} value={t}>
                {SESSION_LABELS[t].long}
              </option>
            ))}
            <option value={WEEKEND_SESSION}>Hafta notları</option>
          </select>
        </div>
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px] text-primary">
          <input
            type="checkbox"
            name="telsiz"
            value="1"
            defaultChecked={filters.radio}
            className="size-5 accent-amber"
          />
          Telsiz kaydı olanlar
        </label>
      </fieldset>
    </form>
  );
}
