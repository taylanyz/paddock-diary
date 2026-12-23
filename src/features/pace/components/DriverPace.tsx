import Link from "next/link";
import { DataPanel } from "@/components/ui";
import type { SeasonData } from "@/features/season-stats";
import { formatLapMs } from "@/server/queries/format";
import { formatGap, summarizeGaps, type GapSummary, type PaceRound } from "../lib/pace";
import { getDriverPace } from "../server";
import { GapChart, type GapBar } from "./GapChart";

const th = "px-3 py-2 text-left font-mono text-[11px] font-normal uppercase tracking-widest text-muted";
const td = "px-3 py-2";
const shortName = (n: string) => n.replace(" Grand Prix", " GP");

/** "Tempo" on the driver page: qualifying gap and race pace against the teammate. */
export async function DriverPace({ driverId, data }: { driverId: string; data: SeasonData }) {
  let rows: PaceRound[];
  try {
    rows = await getDriverPace(driverId, data.year);
  } catch (err) {
    console.error("driver pace", err);
    return null;
  }
  if (rows.length === 0) return null;

  const last = (id: string) => data.drivers[id]?.lastName ?? id;
  const me = last(driverId);
  // Most shared rounds first.
  const mates = [...new Set(rows.map((r) => r.mateId))].sort(
    (a, b) => rows.filter((r) => r.mateId === b).length - rows.filter((r) => r.mateId === a).length,
  );
  const bars = (of: (r: PaceRound) => { gapMs: number; detail: string } | null): GapBar[] =>
    rows.map((r) => ({
      key: `${r.round}-${r.mateId}`,
      round: r.round,
      name: shortName(r.name),
      mate: last(r.mateId),
      gapMs: of(r)?.gapMs ?? null,
      detail: of(r)?.detail ?? null,
    }));

  return (
    <DataPanel
      id="tempo"
      eyebrow={`${data.year} sezonu`}
      title="Takım arkadaşına karşı tempo"
      aside={<span className="font-mono text-xs text-muted">Kaynak: sıralama süreleri · OpenF1 turları</span>}
    >
      <div className="flex flex-col gap-6">
        <ul className="flex flex-col gap-3">
          {mates.map((id) => {
            const own = rows.filter((r) => r.mateId === id);
            return (
              <li key={id} className="grid gap-3 md:grid-cols-2">
                <Verdict label="Sıralama" me={me} mate={last(id)} s={summarizeGaps(own.map((r) => r.quali?.gapMs))} />
                <Verdict label="Yarış temposu" me={me} mate={last(id)} s={summarizeGaps(own.map((r) => r.race?.gapMs))} perLap />
              </li>
            );
          })}
        </ul>

        <div className="flex flex-col gap-3">
          <ul aria-label="Çubuklar" className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-2.5 rounded-sm bg-teal" />
              <span>
                Yukarı: <span lang="en">{me}</span> daha hızlı
              </span>
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-2.5 rounded-sm bg-amber" />
              Aşağı: takım arkadaşı daha hızlı
            </li>
            <li>× karşılaştırma yok</li>
          </ul>
          <div className="grid gap-6 lg:grid-cols-2">
            <GapChart
              title="Sıralama farkı, saniye"
              driver={me}
              bars={bars((r) => r.quali && { gapMs: r.quali.gapMs, detail: `${r.quali.segment} süreleri` })}
            />
            <GapChart
              title="Yarışta tur başına fark, saniye"
              driver={me}
              bars={bars((r) => r.race && { gapMs: r.race.gapMs, detail: `${r.race.laps} ortak temiz tur` })}
            />
          </div>
        </div>

        <details className="group rounded-lg border border-subtle">
          <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 px-4 text-sm hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber [&::-webkit-details-marker]:hidden">
            <span aria-hidden className="text-muted transition-transform group-open:rotate-90">›</span>
            Yarış yarış süreler
          </summary>
          <div className="overflow-x-auto border-t border-subtle">
            <table className="w-full text-sm">
              <caption className="sr-only">
                {me} ve takım arkadaşının sıralama süreleri ile yarıştaki ortalama turları
              </caption>
              <thead className="bg-raised">
                <tr>
                  <th scope="col" className={th}>Tur</th>
                  <th scope="col" className={th}>Yarış haftası</th>
                  <th scope="col" className={th}>Takım arkadaşı</th>
                  <th scope="col" className={th}>Bölüm</th>
                  <th scope="col" className={`${th} text-right`}>Sıralama</th>
                  <th scope="col" className={`${th} text-right`}>Fark</th>
                  <th scope="col" className={`${th} text-right`}>Yarış ort. tur</th>
                  <th scope="col" className={`${th} text-right`}>Fark</th>
                  <th scope="col" className={`${th} text-right`}>Ortak tur</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-subtle">
                {rows.map((r) => (
                  <tr key={`${r.round}-${r.mateId}`} className="hover:bg-raised">
                    <td className={`${td} font-mono text-muted`}>{r.round}</td>
                    <th scope="row" className={`${td} text-left font-normal`}>
                      <Link href={`/sezon/${data.year}/${r.round}`} lang="en" className="underline-offset-4 hover:underline">
                        {shortName(r.name)}
                      </Link>
                    </th>
                    <td className={`${td} text-muted`} lang="en">{last(r.mateId)}</td>
                    <td className={`${td} font-mono text-muted`}>{r.quali?.segment ?? "—"}</td>
                    <Times own={r.quali?.ownMs} mate={r.quali?.mateMs} />
                    <Gap ms={r.quali?.gapMs} />
                    <Times own={r.race?.ownMs} mate={r.race?.mateMs} />
                    <Gap ms={r.race?.gapMs} />
                    <td className={`${td} text-right font-mono tabular-nums text-muted`}>{r.race?.laps ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>

        <p className="text-xs leading-relaxed text-muted">
          Sıralama: ikisinin de süre yaptığı son bölüm (Q3, yoksa Q2, yoksa Q1). Yarış: ikisinin de temiz olduğu aynı turların
          ortalaması; ilk tur, pit turları, güvenlik aracı, sanal güvenlik aracı ve kırmızı bayrak turları ile çok yavaş turlar
          sayılmaz. 10&apos;dan az ortak tur varsa karşılaştırma yapılmaz. Lastik ve trafik farkı hesaba katılmaz.
        </p>
      </div>
    </DataPanel>
  );
}

function Verdict({ label, me, mate, s, perLap = false }: { label: string; me: string; mate: string; s: GapSummary | null; perLap?: boolean }) {
  return (
    <div className="rounded-lg border border-subtle bg-raised p-4">
      <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
        {label} · <span lang="en">{mate}</span>
      </p>
      {s ? (
        <>
          <p className="mt-1 text-lg text-primary">
            {s.typicalMs === 0 ? (
              "Eşit"
            ) : (
              <>
                <span lang="en">{s.typicalMs > 0 ? me : mate}</span>{" "}
                <span className="font-display text-3xl font-extrabold leading-none">{formatGap(s.typicalMs)}</span> sn hızlı
                {perLap && " (tur başına)"}
              </>
            )}
          </p>
          <p className="mt-1 text-xs text-muted">
            {s.count} haftanın ortancası · {me} {s.faster}, {mate} {s.slower} hafta daha hızlı
          </p>
        </>
      ) : (
        <p className="mt-1 text-sm text-muted">Karşılaştırılacak hafta yok.</p>
      )}
    </div>
  );
}

/** Driver's time over the teammate's. */
function Times({ own, mate }: { own?: number; mate?: number }) {
  return (
    <td className={`${td} text-right font-mono tabular-nums`}>
      {own == null || mate == null ? (
        <span className="text-muted">—</span>
      ) : (
        <>
          {formatLapMs(own)}
          <span className="block text-xs text-muted">
            <span className="sr-only">takım arkadaşı </span>
            {formatLapMs(mate)}
          </span>
        </>
      )}
    </td>
  );
}

function Gap({ ms }: { ms?: number }) {
  if (ms == null) return <td className={`${td} text-right text-muted`}>—</td>;
  return (
    <td className={`${td} whitespace-nowrap text-right font-mono tabular-nums`}>
      <span aria-hidden className={ms > 0 ? "text-teal" : ms < 0 ? "text-amber" : "text-muted"}>
        {ms > 0 ? "▲" : ms < 0 ? "▼" : "="}
      </span>{" "}
      {formatGap(ms)}
      <span className="sr-only">{ms > 0 ? " hızlı" : ms < 0 ? " yavaş" : ""}</span>
    </td>
  );
}
