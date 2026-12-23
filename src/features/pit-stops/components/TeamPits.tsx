import Link from "next/link";
import { DataPanel } from "@/components/ui";
import type { SeasonData } from "@/features/season-stats";
import { teamColor } from "@/server/queries/format";
import { formatSec, rankTeams, summarizeStops } from "../lib/pits";
import { loadPits, raceName, SOURCE_NOTE, td, th, Tile } from "./parts";

/** "Pit ekibi" on the team page: stop times next to every other team. */
export async function TeamPits({ teamId, data }: { teamId: string; data: SeasonData }) {
  const all = await loadPits(data.year);
  const table = all ? rankTeams(all) : [];
  const own = table.find((t) => t.teamId === teamId);
  if (!all || !own) return null;

  const races = all.filter((r) => r.teamId === teamId);
  const drivers = [...new Set(races.map((r) => r.driverId))]
    .map((id) => ({ id, ...summarizeStops(races.filter((r) => r.driverId === id)) }))
    .sort((a, b) => b.stops - a.stops);
  const slowest = Math.max(...table.map((t) => t.typicalSec!));
  const color = teamColor(data.teams[teamId]?.colorHex);
  const last = (id: string) => data.drivers[id]?.lastName ?? id;

  return (
    <DataPanel
      id="pit-ekibi"
      eyebrow={`${data.year} sezonu`}
      title="Pit ekibi"
      aside={<span className="font-mono text-xs text-muted">Kaynak: OpenF1 · {new Set(races.map((r) => r.round)).size} yarış</span>}
    >
      <div className="flex flex-col gap-6">
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Tile label="Hız sırası" value={`${own.rank}.`} note={`${table.length} takım arasında, tipik durmaya göre`} />
          <Tile label="Tipik durma" value={formatSec(own.typicalSec!)} unit="sn" note={`süresi bilinen ${own.timed} duruşun ortancası`} />
          <Tile
            label="En hızlı durma"
            value={formatSec(own.fastest!.sec)}
            unit="sn"
            note={`${last(own.fastest!.driverId)}, ${raceName(data, own.fastest!.round)}`}
          />
          <Tile
            label="Lastik değişimi"
            value={own.stops}
            note={drivers.map((d) => `${last(d.id)} ${d.stops}`).join(" · ")}
          />
        </dl>

        <div className="overflow-x-auto rounded-lg border border-subtle">
          <table className="w-full text-sm">
            <caption className="sr-only">{data.year} sezonunda takımların durma süreleri, hızlıdan yavaşa</caption>
            <thead className="bg-raised">
              <tr>
                <th scope="col" className={th}>Sıra</th>
                <th scope="col" className={th}>Takım</th>
                <th scope="col" className={`${th} w-1/2`}>Tipik durma, sn</th>
                <th scope="col" className={`${th} text-right`}>En hızlı</th>
                <th scope="col" className={`${th} text-right`}>Duruş</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-subtle">
              {table.map((t) => {
                const me = t.teamId === teamId;
                return (
                  <tr key={t.teamId} aria-current={me || undefined} className={me ? "bg-raised font-medium" : "hover:bg-raised"}>
                    <td className={`${td} font-mono text-muted`}>{t.rank}</td>
                    <th scope="row" className={`${td} whitespace-nowrap text-left ${me ? "font-medium" : "font-normal"}`}>
                      <Link href={`/takim/${encodeURIComponent(t.teamId)}`} lang="en" className="underline-offset-4 hover:underline">
                        {data.teams[t.teamId]?.name ?? t.teamId}
                      </Link>
                    </th>
                    <td className={td}>
                      <span className="flex items-center gap-3">
                        <span aria-hidden className="h-2 min-w-32 flex-1">
                          <span
                            className="block h-full rounded-r-full"
                            style={{ width: `${(t.typicalSec! / slowest) * 100}%`, background: me ? color : "var(--text-muted)", opacity: me ? 1 : 0.45 }}
                          />
                        </span>
                        <span className="w-10 text-right font-mono tabular-nums">{formatSec(t.typicalSec!)}</span>
                      </span>
                    </td>
                    <td className={`${td} text-right font-mono tabular-nums`}>{formatSec(t.fastest!.sec)}</td>
                    <td className={`${td} text-right font-mono tabular-nums text-muted`}>{t.stops}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="text-xs leading-relaxed text-muted">{SOURCE_NOTE}</p>
      </div>
    </DataPanel>
  );
}
