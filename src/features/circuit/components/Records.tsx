import type { CircuitRecords } from "../lib/history";
import { StatCard } from "./shared";

/** §4.3 item 6: one big number per card. */
export function Records({ records, races }: { records: CircuitRecords; races: number }) {
  const { fastestLap, mostWins, mostPoles, mostPodiums, mostWinsTeam } = records;
  const name = (n: string) => <span lang="en">{n}</span>;
  const years = (ys: number[]) => (ys.length <= 4 ? ys.join(", ") : `${ys[0]}–${ys.at(-1)}`);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <StatCard
        label="En hızlı yarış turu"
        value={fastestLap?.fastestLap?.time ?? "—"}
        accent="red"
        detail={
          fastestLap ? (
            <>
              {name(`${fastestLap.driver.firstName} ${fastestLap.driver.lastName}`)} · {fastestLap.year}
              {fastestLap.fastestLap?.lap ? `, ${fastestLap.fastestLap.lap}. tur` : ""}
              <span className="mt-1 block text-xs">Yarış turu verisi 2004&apos;ten beri; pist düzeni değişmiş olabilir.</span>
            </>
          ) : (
            "Bu pist için tur süresi verisi yok."
          )
        }
      />
      <StatCard
        label="En çok galibiyet"
        value={mostWins?.count ?? "—"}
        detail={mostWins ? <>{name(mostWins.name)} · {years(mostWins.years)}</> : "—"}
      />
      <StatCard
        label="En çok pole"
        value={mostPoles?.count ?? "—"}
        detail={mostPoles ? <>{name(mostPoles.name)} · {years(mostPoles.years)}</> : "—"}
      />
      <StatCard
        label="En çok podyum"
        value={mostPodiums?.count ?? "—"}
        detail={mostPodiums ? <>{name(mostPodiums.name)}</> : "—"}
      />
      <StatCard
        label="En başarılı takım"
        value={mostWinsTeam?.count ?? "—"}
        accent="teal"
        detail={mostWinsTeam ? <>{name(mostWinsTeam.name)} · {races} yarışın {mostWinsTeam.count}&apos;i</> : "—"}
      />
    </div>
  );
}
