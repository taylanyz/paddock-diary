import Link from "next/link";
import { DataPanel } from "@/components/ui";
import { COMPOUND, CompoundLegend, StintBar } from "@/features/race-story/StintBar";
import type { SeasonData } from "@/features/season-stats";
import { compoundLaps, formatSec, strategies, summarizeStops } from "../lib/pits";
import { Compounds, loadPits, raceName, SOURCE_NOTE, td, th, Tile } from "./parts";

/** "Pit ve lastik" on the driver page: stop times, strategies, stints per race. */
export async function DriverPits({ driverId, data }: { driverId: string; data: SeasonData }) {
  const races = (await loadPits(data.year))?.filter((r) => r.driverId === driverId) ?? [];
  if (races.length === 0) return null;

  const s = summarizeStops(races);
  const plans = strategies(races);
  const laps = compoundLaps(races);
  const totalLaps = laps.reduce((n, l) => n + l.laps, 0);
  const share = (n: number) => Math.round((n / totalLaps) * 100);
  // Strategies used more than once; the rest are one-offs.
  const repeated = plans.filter((p) => p.rounds.length > 1);
  const oneOffs = plans.length - repeated.length;
  const result = (round: number) => data.results.find((r) => r.round === round && r.kind === "RACE" && r.driverId === driverId);

  return (
    <DataPanel
      id="pit-lastik"
      eyebrow={`${data.year} sezonu`}
      title="Pit ve lastik"
      aside={<span className="font-mono text-xs text-muted">Kaynak: OpenF1 · {races.length} yarış</span>}
    >
      <div className="flex flex-col gap-6">
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <Tile
            label="Lastik değişimi"
            value={s.stops}
            note={`yarış başına ${(s.stops / races.length).toFixed(1).replace(".", ",")}`}
          />
          <Tile
            label="Tipik durma"
            value={s.typicalSec == null ? "—" : formatSec(s.typicalSec)}
            unit={s.typicalSec == null ? undefined : "sn"}
            note={`süresi bilinen ${s.timed} duruşun ortancası`}
          />
          <Tile
            label="En hızlı durma"
            value={s.fastest ? formatSec(s.fastest.sec) : "—"}
            unit={s.fastest ? "sn" : undefined}
            note={s.fastest ? raceName(data, s.fastest.round) : undefined}
          />
        </dl>

        <div className="grid gap-6 md:grid-cols-2">
          <section aria-labelledby="stratejiler" className="flex flex-col gap-3">
            <h4 id="stratejiler" className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">
              En çok kullandığı stratejiler
            </h4>
            {repeated.length > 0 ? (
              <ul className="flex flex-col gap-2">
                {repeated.slice(0, 4).map((p) => (
                  <li key={p.compounds.join("-")} className="flex items-center justify-between gap-3 text-sm">
                    <Compounds list={p.compounds} />
                    <span className="font-mono tabular-nums">{p.rounds.length} yarış</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">Aynı lastik sırasını iki kez kullanmadı.</p>
            )}
            {repeated.length > 0 && oneOffs > 0 && (
              <p className="text-xs text-muted">{oneOffs} farklı strateji de birer kez.</p>
            )}
          </section>

          <section aria-labelledby="lastik-turlari" className="flex flex-col gap-3">
            <h4 id="lastik-turlari" className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">
              Hangi lastikle kaç tur
            </h4>
            <ul className="flex flex-col gap-2">
              {laps.map((l) => (
                <li key={l.compound} className="grid grid-cols-[5.5rem_1fr_6.5rem] items-center gap-3 text-sm">
                  <span>{COMPOUND[l.compound].label}</span>
                  <span aria-hidden className="h-2 overflow-hidden rounded-full bg-raised">
                    <span
                      className="block h-full rounded-full"
                      style={{ width: `${(l.laps / laps[0].laps) * 100}%`, background: COMPOUND[l.compound].bg }}
                    />
                  </span>
                  <span className="text-right font-mono tabular-nums">
                    {l.laps} <span className="text-muted">· %{share(l.laps)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section aria-labelledby="yaris-lastikleri" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h4 id="yaris-lastikleri" className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">
              Yarış yarış lastikler
            </h4>
            <CompoundLegend used={new Set(laps.map((l) => l.compound))} />
          </div>
          <div className="overflow-x-auto rounded-lg border border-subtle">
            <table className="w-full text-sm">
              <caption className="sr-only">{data.year} sezonunda her yarıştaki lastikler ve durma süreleri</caption>
              <thead className="bg-raised">
                <tr>
                  <th scope="col" className={th}>Tur</th>
                  <th scope="col" className={th}>Yarış haftası</th>
                  <th scope="col" className={`${th} w-1/2`}>Lastikler</th>
                  <th scope="col" className={th}>Durma süreleri</th>
                  <th scope="col" className={`${th} text-right`}>Bitiş</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-subtle">
                {races.map((r) => {
                  const pos = result(r.round)?.position;
                  return (
                    <tr key={r.round} className="hover:bg-raised">
                      <td className={`${td} font-mono text-muted`}>{r.round}</td>
                      <th scope="row" className={`${td} whitespace-nowrap text-left font-normal`}>
                        <Link href={`/sezon/${data.year}/${r.round}`} lang="en" className="underline-offset-4 hover:underline">
                          {raceName(data, r.round)}
                        </Link>
                      </th>
                      <td className={td}>
                        <div className="relative h-5 min-w-64 rounded-sm bg-raised">
                          <StintBar stints={r.stints} laps={r.raceLaps} label={`${raceName(data, r.round)} lastikleri`} />
                        </div>
                      </td>
                      <td className={`${td} whitespace-nowrap font-mono text-xs tabular-nums`}>
                        {r.stops.length === 0 ? (
                          <span className="text-muted">duruş yok</span>
                        ) : (
                          r.stops.map((st) => (st.stopSec == null ? "?" : formatSec(st.stopSec))).join(" · ")
                        )}
                      </td>
                      <td className={`${td} text-right font-mono tabular-nums`}>{pos == null ? "—" : `P${pos}`}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <p className="text-xs leading-relaxed text-muted">
          {SOURCE_NOTE} Bunlar tabloda &quot;?&quot; ile görünür. Taralı şerit kullanılmış lastikle başlanan bölümdür. Kırmızı
          bayrakta değişen lastikler şeritte görünür ama duruş sayılmaz.
        </p>
      </div>
    </DataPanel>
  );
}
