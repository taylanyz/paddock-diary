"use client";

import { useState } from "react";
import { Podium } from "@/components/ui";
import { raceKey, type Leader, type PodiumYear, type PoleRow } from "../lib/history";
import { CircuitSection, colorOf, PersonLine, StatCard, type Lookup } from "./shared";

const DEFAULT_ROWS = 10;

type Props = {
  poles: PoleRow[];
  podiums: PodiumYear[];
  poleLeader: Leader | null;
  winLeader: Leader | null;
  teamWinLeader: Leader | null;
  lookup: Lookup;
};

const label = (r: { year: number; raceName: string }, twoInYear: boolean) =>
  twoInYear ? `${r.year} · ${r.raceName}` : String(r.year);

/**
 * §4.3 items 4 and 5. One selected race shared by both sections: picking a
 * year in the pole list selects it in the podium section too.
 */
export function PolesPodiums({ poles, podiums, poleLeader, winLeader, teamWinLeader, lookup }: Props) {
  const [selected, setSelected] = useState<string | null>(podiums[0] ? raceKey(podiums[0]) : poles[0] ? raceKey(poles[0]) : null);
  const [allPoles, setAllPoles] = useState(false);
  const [allPodiums, setAllPodiums] = useState(false);

  const years = new Map<number, number>();
  for (const p of podiums) years.set(p.year, (years.get(p.year) ?? 0) + 1);
  const twoInYear = (y: number) => (years.get(y) ?? 0) > 1;

  const shownPoles = allPoles ? poles : poles.slice(0, DEFAULT_ROWS);
  const shownPodiums = allPodiums ? podiums : podiums.slice(0, DEFAULT_ROWS);
  const current = podiums.find((p) => raceKey(p) === selected) ?? podiums[0];
  const currentPole = poles.find((p) => raceKey(p) === selected);

  const rowClass = (on: boolean) =>
    `flex min-h-11 w-full items-center gap-3 rounded-md border px-3 py-2 text-left transition-colors ${
      on ? "border-amber/60 bg-amber/5" : "border-transparent hover:bg-raised"
    }`;

  return (
    <>
      <CircuitSection id="pole" eyebrow="Sıralama" title="Pole sahipleri">
        {poles.length === 0 ? (
          <p className="text-muted">Bu pist için pole bilgisi yok.</p>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-12">
            <div className="rounded-xl border border-subtle bg-surface p-3 lg:col-span-8">
              <ul className="flex flex-col gap-1" aria-label="Yıllara göre pole sahipleri, en yeni üstte">
                {shownPoles.map((p) => {
                  const key = raceKey(p);
                  return (
                    <li key={key}>
                      <button type="button" aria-pressed={selected === key} onClick={() => setSelected(key)} className={rowClass(selected === key)}>
                        <span className="w-14 shrink-0 font-mono text-sm text-muted">{label(p, twoInYear(p.year))}</span>
                        <PersonLine
                          row={p}
                          lookup={lookup}
                          value={
                            p.source === "qualifying" ? (
                              <span className="text-amber">{p.time ?? "—"}</span>
                            ) : (
                              <span className="text-xs text-muted" title="Sıralama verisi yok; yarışa 1. sıradan başlayan pilot">
                                grid 1
                              </span>
                            )
                          }
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
              {poles.length > DEFAULT_ROWS && (
                <button
                  type="button"
                  onClick={() => setAllPoles((v) => !v)}
                  aria-expanded={allPoles}
                  className="mt-2 flex min-h-11 w-full items-center justify-center rounded-md font-mono text-xs uppercase tracking-widest text-muted hover:bg-raised hover:text-primary"
                >
                  {allPoles ? "Son 10 yılı göster" : `Tümünü göster (${poles.length})`}
                </button>
              )}
              <p className="mt-2 px-3 text-xs text-muted">
                Süreler sıralamadaki en iyi tur (Jolpica, 1994 sonrası). Öncesinde sıralama verisi olmadığı için yarışa 1. sıradan başlayan pilot gösterilir.
              </p>
            </div>
            <div className="flex flex-col gap-4 lg:col-span-4">
              {poleLeader && (
                <StatCard
                  label="Bu pistte en çok pole"
                  value={poleLeader.count}
                  unit="kez"
                  detail={<span lang="en">{poleLeader.name}</span>}
                />
              )}
              {currentPole && (
                <div className="rounded-xl border border-subtle bg-surface p-5">
                  <p className="font-mono text-[11px] uppercase tracking-widest text-muted">Seçili yıl</p>
                  <p className="mt-1 font-display text-3xl font-extrabold uppercase">{currentPole.year}</p>
                  <p className="text-sm text-muted">{currentPole.raceName}</p>
                  <a href="#podyum" className="mt-3 inline-flex min-h-11 items-center text-sm text-amber underline-offset-4 hover:underline">
                    Bu yılın podyumuna git ↓
                  </a>
                </div>
              )}
            </div>
          </div>
        )}
      </CircuitSection>

      <CircuitSection id="podyum" eyebrow="Yarış" title="Podyumlar">
        {podiums.length === 0 ? (
          <p className="text-muted">Bu pist için yarış sonucu yok.</p>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-12">
            <div className="flex flex-col gap-6 lg:col-span-8">
              {current && (
                <div className="rounded-xl border border-subtle bg-surface p-6">
                  <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
                    {current.year} · <span lang="en">{current.raceName}</span>
                  </p>
                  <div className="mx-auto mt-4 max-w-lg">
                    <Podium
                      entries={current.places.flatMap((r, i) =>
                        r
                          ? [
                              {
                                position: i + 1,
                                firstName: r.driver.firstName,
                                lastName: r.driver.lastName,
                                headshotUrl: lookup.headshots[r.driver.id],
                                teamName: r.team.name,
                                teamColor: colorOf(lookup, r.team.id),
                                detail: i === 0 ? r.time : null,
                              },
                            ]
                          : [],
                      )}
                    />
                  </div>
                </div>
              )}
              <div className="overflow-hidden rounded-xl border border-subtle bg-surface">
                <table className="w-full text-sm">
                  <caption className="sr-only">Yıllara göre podyumlar, en yeni üstte</caption>
                  <thead>
                    <tr className="border-b border-subtle font-mono text-[11px] uppercase tracking-widest text-muted">
                      <th scope="col" className="px-4 py-3 text-left font-medium">Yıl</th>
                      <th scope="col" className="px-2 py-3 text-left font-medium">1.</th>
                      <th scope="col" className="px-2 py-3 text-left font-medium">2.</th>
                      <th scope="col" className="px-2 py-3 text-left font-medium">3.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shownPodiums.map((p) => {
                      const key = raceKey(p);
                      const on = !!current && key === raceKey(current);
                      return (
                        <tr key={key} className={`border-b border-subtle last:border-0 ${on ? "bg-amber/5" : ""}`}>
                          <th scope="row" className="px-2 py-1 text-left font-normal">
                            <button
                              type="button"
                              aria-pressed={on}
                              onClick={() => setSelected(key)}
                              className={`min-h-11 rounded-md px-2 font-mono text-sm ${on ? "text-amber" : "text-muted hover:text-primary"}`}
                            >
                              {label(p, twoInYear(p.year))}
                            </button>
                          </th>
                          {p.places.map((r, i) => (
                            <td key={i} className="px-2 py-1">
                              {r ? (
                                <span className="flex items-center gap-2">
                                  <span aria-hidden className="h-4 w-1 shrink-0 rounded-full" style={{ background: colorOf(lookup, r.team.id) }} />
                                  <span lang="en" className="truncate uppercase">
                                    {r.driver.lastName}
                                  </span>
                                </span>
                              ) : (
                                <span className="text-muted">—</span>
                              )}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {podiums.length > DEFAULT_ROWS && (
                  <button
                    type="button"
                    onClick={() => setAllPodiums((v) => !v)}
                    aria-expanded={allPodiums}
                    className="flex min-h-11 w-full items-center justify-center border-t border-subtle font-mono text-xs uppercase tracking-widest text-muted hover:bg-raised hover:text-primary"
                  >
                    {allPodiums ? "Son 10 yılı göster" : `Tümünü göster (${podiums.length})`}
                  </button>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-4 lg:col-span-4">
              {winLeader && (
                <StatCard label="En çok kazanan pilot" value={winLeader.count} unit="galibiyet" detail={<span lang="en">{winLeader.name}</span>} />
              )}
              {teamWinLeader && (
                <StatCard
                  label="En çok kazanan takım"
                  value={teamWinLeader.count}
                  unit="galibiyet"
                  accent="teal"
                  detail={<span lang="en">{teamWinLeader.name}</span>}
                />
              )}
            </div>
          </div>
        )}
      </CircuitSection>
    </>
  );
}
