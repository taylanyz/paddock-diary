import { COMPOUND } from "@/features/race-story/StintBar";
import type { Compound } from "@/features/race-story/lib/race";
import type { SeasonData } from "@/features/season-stats";
import type { RacePits } from "../lib/pits";
import { getSeasonPits } from "../server";

export const th = "px-3 py-2 text-left font-mono text-[11px] font-normal uppercase tracking-widest text-muted";
export const td = "px-3 py-2";

/** Season pits, or null (panel hidden) when they cannot be read. */
export async function loadPits(year: number): Promise<RacePits[] | null> {
  try {
    return await getSeasonPits(year);
  } catch (err) {
    console.error("season pits", err);
    return null;
  }
}

export const raceName = (data: SeasonData, round: number) =>
  data.meetings.find((m) => m.round === round)?.name.replace(" Grand Prix", " GP") ?? `Tur ${round}`;

export function Tile({ label, value, unit, note }: { label: string; value: string | number; unit?: string; note?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-subtle bg-raised p-4">
      <dt className="font-mono text-[11px] uppercase tracking-widest text-muted">{label}</dt>
      <dd className="font-display text-4xl font-extrabold leading-none text-primary">
        {value}
        {unit && <span className="ml-1 font-sans text-sm font-normal text-muted">{unit}</span>}
      </dd>
      {note && <dd className="text-xs text-muted">{note}</dd>}
    </div>
  );
}

/** Compound sequence as lettered dots; spoken with the full names. */
export function Compounds({ list }: { list: Compound[] }) {
  return (
    <span className="inline-flex gap-1">
      <span className="sr-only">{list.map((c) => COMPOUND[c].label).join(", ")}</span>
      {list.map((c, i) => (
        <span
          key={i}
          aria-hidden
          title={COMPOUND[c].label}
          className="inline-flex size-6 items-center justify-center rounded-full font-mono text-[11px] font-bold"
          style={{ background: COMPOUND[c].bg, color: COMPOUND[c].fg }}
        >
          {COMPOUND[c].short}
        </span>
      ))}
    </span>
  );
}

export const SOURCE_NOTE =
  "Durma süresi, aracın kutusunda hareketsiz kaldığı süredir; pit yolundan geçiş dahil değildir. Yalnızca yarışlardaki lastik değişimleri sayılır, içinden geçme cezaları ve kırmızı bayrak beklemeleri sayılmaz. Tipik süre ortancadır: kutuda çekilen 5-10 saniyelik cezalar ve sorunlu duruşlar onu bozmaz. OpenF1 bazı duruşların süresini vermiyor.";
