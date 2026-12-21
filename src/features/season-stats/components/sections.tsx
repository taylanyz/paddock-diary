import Link from "next/link";
import { DataPanel, DriverAvatar } from "@/components/ui";
import { teamColor } from "@/server/queries/format";
import {
  driverRounds,
  driverStandings,
  finishText,
  formatPoints,
  leaderSeries,
  summarize,
  teammateDuels,
  teamRounds,
  teamStandings,
} from "../lib/season";
import type { SeasonData } from "../server";
import { PointsChart, type PointsSeries } from "./PointsChart";

const th = "px-3 py-2 text-left font-mono text-[11px] font-normal uppercase tracking-widest text-muted";
const td = "px-3 py-2";
const one = (n: number | null, digits = 1) => (n == null ? "—" : n.toFixed(digits).replace(".", ","));

function Tile({ label, value, note }: { label: string; value: string | number; note?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-subtle bg-raised p-4">
      <dt className="font-mono text-[11px] uppercase tracking-widest text-muted">{label}</dt>
      <dd className="font-display text-4xl font-extrabold leading-none text-primary">{value}</dd>
      {note && <dd className="text-xs text-muted">{note}</dd>}
    </div>
  );
}

/** Finishing position cell: podiums marked with a shape + text, not colour alone. */
function Finish({ pos, dnf, status }: { pos: number | null; dnf: boolean; status?: string | null }) {
  const text = finishText(pos, dnf);
  if (dnf) {
    return (
      <span className="font-mono text-muted" title={status ?? undefined}>
        {text}
      </span>
    );
  }
  const podium = pos != null && pos <= 3;
  return (
    <span className={`font-mono tabular-nums ${pos === 1 ? "font-bold text-amber" : podium ? "font-bold text-primary" : "text-primary"}`}>
      {podium && <span aria-hidden>▲ </span>}
      {text}
      {podium && <span className="sr-only"> (podyum)</span>}
    </span>
  );
}

const roundNames = (data: SeasonData) => Object.fromEntries(data.meetings.map((m) => [m.round, m.name.replace(" Grand Prix", " GP")]));

/* ───────────── Driver ───────────── */

export function DriverSeason({ data, driverId }: { data: SeasonData; driverId: string }) {
  const lines = driverRounds(data.results, driverId);
  if (!lines.length) return null;
  const table = driverStandings(data.results);
  const standing = table.find((s) => s.driverId === driverId);
  const s = summarize(lines, data.results, driverId);
  const leader = leaderSeries(data.results, "driver");
  const team = standing ? data.teams[standing.teamId] : undefined;
  const color = teamColor(team?.colorHex);
  const names = roundNames(data);
  const duels = teammateDuels(data.results, driverId);
  const series: PointsSeries[] = [{ label: data.drivers[driverId]?.lastName ?? driverId, color, points: lines.map((l) => [l.round, l.total]) }];
  if (leader && leader.id !== driverId) {
    series.push({ label: `Lider · ${data.drivers[leader.id]?.lastName ?? leader.id}`, color: "", dashed: true, points: leader.series });
  }
  const gapToLeader = leader && standing && leader.id !== driverId ? (leader.series.at(-1)?.[1] ?? 0) - standing.points : null;

  return (
    <DataPanel
      id="pilot-sezon"
      eyebrow={`${data.year} sezonu`}
      title="Sezon boyunca"
      aside={<span className="font-mono text-xs text-muted">Kaynak: yarış, sprint ve sıralama sonuçları</span>}
    >
      <div className="flex flex-col gap-6">
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
          <Tile
            label="Şampiyona"
            value={standing ? `${standing.position}.` : "—"}
            note={gapToLeader != null ? `lidere ${formatPoints(gapToLeader)} puan` : standing ? "şampiyon / lider" : undefined}
          />
          <Tile label="Puan" value={formatPoints(s.points)} note={s.sprintPoints ? `${formatPoints(s.sprintPoints)} sprintten` : undefined} />
          <Tile label="Galibiyet" value={s.wins} />
          <Tile label="Podyum" value={s.podiums} />
          <Tile label="Pole" value={s.poles} />
          <Tile label="Puanlı bitiş" value={`${s.pointsFinishes}/${s.races}`} />
          <Tile label="DNF" value={s.dnfs} note="yarışı bitiremediği" />
          <Tile
            label="Ort. sıralama"
            value={one(s.avgQuali)}
            note={`yarış ort. ${one(s.avgFinish)} · ${s.positionsGained >= 0 ? "+" : "−"}${Math.abs(s.positionsGained)} poz. gridden bitişe`}
          />
        </dl>

        <PointsChart series={series} rounds={names} title="Puan birikimi, tur tur" />

        {duels.length > 0 && (
          <section aria-labelledby="takim-arkadasi" className="flex flex-col gap-3">
            <h4 id="takim-arkadasi" className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">
              Takım arkadaşıyla
            </h4>
            <ul className="grid gap-3 md:grid-cols-2">
              {duels.map((d) => {
                const mate = data.drivers[d.teammateId];
                return (
                  <li key={`${d.teammateId}-${d.teamId}`} className="rounded-lg border border-subtle bg-raised p-4">
                    <p className="mb-3 text-sm">
                      <Link href={`/pilot/${encodeURIComponent(d.teammateId)}`} lang="en" className="font-medium underline-offset-4 hover:underline">
                        {mate ? `${mate.firstName} ${mate.lastName}` : d.teammateId}
                      </Link>{" "}
                      <span className="text-muted">· {data.teams[d.teamId]?.name} · {d.rounds} hafta</span>
                    </p>
                    <Duel label="Sıralama" a={d.quali[0]} b={d.quali[1]} />
                    <Duel label="Yarış" a={d.race[0]} b={d.race[1]} />
                    <Duel label="Puan" a={d.points[0]} b={d.points[1]} />
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <div className="overflow-x-auto rounded-lg border border-subtle">
          <table className="w-full text-sm">
            <caption className="sr-only">{data.year} sezonu yarış yarış sonuçları</caption>
            <thead className="bg-raised">
              <tr>
                <th scope="col" className={th}>Tur</th>
                <th scope="col" className={th}>Yarış haftası</th>
                <th scope="col" className={th}>Sıralama</th>
                <th scope="col" className={th}>Grid</th>
                <th scope="col" className={th}>Yarış</th>
                <th scope="col" className={th}>Sprint</th>
                <th scope="col" className={`${th} text-right`}>Puan</th>
                <th scope="col" className={`${th} text-right`}>Toplam</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-subtle">
              {lines.map((l) => (
                <tr key={l.round} className="hover:bg-raised">
                  <td className={`${td} font-mono text-muted`}>{l.round}</td>
                  <th scope="row" className={`${td} text-left font-normal`}>
                    <Link href={`/sezon/${data.year}/${l.round}`} lang="en" className="underline-offset-4 hover:underline">
                      {names[l.round] ?? `Tur ${l.round}`}
                    </Link>
                  </th>
                  <td className={`${td} font-mono tabular-nums`}>{l.quali == null ? "—" : `P${l.quali}`}</td>
                  <td className={`${td} font-mono tabular-nums text-muted`}>{l.grid ? l.grid : "—"}</td>
                  <td className={td}>
                    <Finish pos={l.race} dnf={l.dnf} status={l.raceStatus} />
                  </td>
                  <td className={`${td} font-mono tabular-nums text-muted`}>{l.sprint == null ? "" : `P${l.sprint}`}</td>
                  <td className={`${td} text-right font-mono tabular-nums`}>{l.points ? formatPoints(l.points) : "·"}</td>
                  <td className={`${td} text-right font-mono tabular-nums text-muted`}>{formatPoints(l.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DataPanel>
  );
}

function Duel({ label, a, b }: { label: string; a: number; b: number }) {
  const total = a + b || 1;
  return (
    <div className="mb-2 grid grid-cols-[5.5rem_3rem_1fr_3rem] items-center gap-2 text-sm last:mb-0">
      <span className="font-mono text-[11px] uppercase tracking-widest text-muted">{label}</span>
      <span className="text-right font-mono tabular-nums">{formatPoints(a)}</span>
      <span aria-hidden className="flex h-2 overflow-hidden rounded-full bg-subtle">
        <span className="h-full bg-teal" style={{ width: `${(a / total) * 100}%` }} />
      </span>
      <span className="font-mono tabular-nums text-muted">{formatPoints(b)}</span>
    </div>
  );
}

/* ───────────── Team ───────────── */

export function TeamSeason({ data, teamId }: { data: SeasonData; teamId: string }) {
  const rounds = teamRounds(data.results, teamId);
  if (!rounds.length) return null;
  const standing = teamStandings(data.results).find((t) => t.teamId === teamId);
  const team = data.teams[teamId];
  const color = teamColor(team?.colorHex);
  const names = roundNames(data);
  const leader = leaderSeries(data.results, "team");
  const poles = data.results.filter((r) => r.teamId === teamId && r.kind === "QUALIFYING" && r.position === 1).length;
  const oneTwos = rounds.filter((r) => r.oneTwo).length;
  const dnfs = rounds.reduce((s, r) => s + r.cars.filter((c) => c.dnf).length, 0);

  // Points per driver for this team (a driver may have raced for others too).
  const perDriver = new Map<string, number>();
  for (const r of data.results) {
    if (r.teamId !== teamId || r.kind === "QUALIFYING") continue;
    perDriver.set(r.driverId, (perDriver.get(r.driverId) ?? 0) + r.points);
  }
  const split = [...perDriver.entries()].sort((a, b) => b[1] - a[1]);
  const maxSplit = Math.max(1, ...split.map(([, p]) => p));
  const driverTable = driverStandings(data.results);

  const series: PointsSeries[] = [{ label: team?.name ?? teamId, color, points: rounds.map((r) => [r.round, r.total]) }];
  if (leader && leader.id !== teamId) {
    series.push({ label: `Lider · ${data.teams[leader.id]?.name ?? leader.id}`, color: "", dashed: true, points: leader.series });
  }
  const gap = leader && standing && leader.id !== teamId ? (leader.series.at(-1)?.[1] ?? 0) - standing.points : null;

  return (
    <DataPanel
      id="takim-sezon"
      eyebrow={`${data.year} sezonu`}
      title="Sezon boyunca"
      aside={<span className="font-mono text-xs text-muted">Kaynak: yarış, sprint ve sıralama sonuçları</span>}
    >
      <div className="flex flex-col gap-6">
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
          <Tile
            label="Takımlar şamp."
            value={standing ? `${standing.position}.` : "—"}
            note={gap != null ? `lidere ${formatPoints(gap)} puan` : standing ? "şampiyon / lider" : undefined}
          />
          <Tile label="Puan" value={formatPoints(standing?.points ?? 0)} />
          <Tile label="Galibiyet" value={standing?.wins ?? 0} />
          <Tile label="Podyum" value={standing?.podiums ?? 0} />
          <Tile label="Pole" value={poles} />
          <Tile label="1-2" value={oneTwos} note="iki araçla ilk iki sıra" />
          <Tile label="DNF" value={dnfs} note="iki araç toplamı" />
        </dl>

        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <PointsChart series={series} rounds={names} title="Puan birikimi, tur tur" />
          <section aria-labelledby="pilot-puanlari" className="flex flex-col gap-3">
            <h4 id="pilot-puanlari" className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">
              Pilotların katkısı
            </h4>
            <ul className="flex flex-col gap-3">
              {split.map(([id, pts]) => {
                const d = data.drivers[id];
                const pos = driverTable.find((s) => s.driverId === id)?.position;
                return (
                  <li key={id} className="flex flex-col gap-1">
                    <span className="flex items-center justify-between gap-2 text-sm">
                      <Link href={`/pilot/${encodeURIComponent(id)}`} lang="en" className="flex items-center gap-2 underline-offset-4 hover:underline">
                        {d && <DriverAvatar firstName={d.firstName} lastName={d.lastName} headshotUrl={d.headshotUrl} teamColor={color} size={28} />}
                        {d ? `${d.firstName} ${d.lastName}` : id}
                      </Link>
                      <span className="font-mono tabular-nums">
                        {formatPoints(pts)} <span className="text-muted">{pos ? `· ${pos}.` : ""}</span>
                      </span>
                    </span>
                    <span aria-hidden className="h-2 overflow-hidden rounded-full bg-raised">
                      <span className="block h-full rounded-full" style={{ width: `${(pts / maxSplit) * 100}%`, background: color }} />
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <div className="overflow-x-auto rounded-lg border border-subtle">
          <table className="w-full text-sm">
            <caption className="sr-only">{data.year} sezonu yarış yarış takım sonuçları</caption>
            <thead className="bg-raised">
              <tr>
                <th scope="col" className={th}>Tur</th>
                <th scope="col" className={th}>Yarış haftası</th>
                <th scope="col" className={th}>Araçlar</th>
                <th scope="col" className={`${th} text-right`}>Puan</th>
                <th scope="col" className={`${th} text-right`}>Toplam</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-subtle">
              {rounds.map((r) => (
                <tr key={r.round} className="hover:bg-raised">
                  <td className={`${td} font-mono text-muted`}>{r.round}</td>
                  <th scope="row" className={`${td} text-left font-normal`}>
                    <Link href={`/sezon/${data.year}/${r.round}`} lang="en" className="underline-offset-4 hover:underline">
                      {names[r.round] ?? `Tur ${r.round}`}
                    </Link>
                    {r.oneTwo && <span className="ml-2 rounded-sm border border-amber px-1.5 font-mono text-[10px] text-amber">1-2</span>}
                  </th>
                  <td className={td}>
                    <span className="flex flex-wrap gap-x-4">
                      {r.cars.map((c) => (
                        <span key={c.driverId} className="inline-flex gap-1.5">
                          <span lang="en" className="font-mono text-xs text-muted">{data.drivers[c.driverId]?.code ?? c.driverId}</span>
                          <Finish pos={c.race} dnf={c.dnf} />
                        </span>
                      ))}
                    </span>
                  </td>
                  <td className={`${td} text-right font-mono tabular-nums`}>{r.points ? formatPoints(r.points) : "·"}</td>
                  <td className={`${td} text-right font-mono tabular-nums text-muted`}>{formatPoints(r.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DataPanel>
  );
}

/* ───────────── Championship tables (/pilotlar) ───────────── */

export function Championships({ data }: { data: SeasonData }) {
  const drivers = driverStandings(data.results);
  const teams = teamStandings(data.results);
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
      <DataPanel id="pilotlar-sampiyonasi" eyebrow={`${data.year} sezonu`} title="Pilotlar">
        <table className="w-full text-sm">
          <caption className="sr-only">{data.year} pilotlar şampiyonası</caption>
          <thead>
            <tr className="border-b border-subtle">
              <th scope="col" className={th}>Sıra</th>
              <th scope="col" className={th}>Pilot</th>
              <th scope="col" className={`${th} text-right`}>Galibiyet</th>
              <th scope="col" className={`${th} text-right`}>Podyum</th>
              <th scope="col" className={`${th} text-right`}>Puan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-subtle">
            {drivers.map((s) => {
              const d = data.drivers[s.driverId];
              const t = data.teams[s.teamId];
              const c = teamColor(t?.colorHex);
              return (
                <tr key={s.driverId} className="hover:bg-raised">
                  <td className={`${td} font-mono tabular-nums text-muted`}>{s.position}</td>
                  <th scope="row" className={`${td} text-left font-normal`}>
                    <Link href={`/pilot/${encodeURIComponent(s.driverId)}`} className="flex min-h-11 items-center gap-3 underline-offset-4 hover:underline">
                      <span aria-hidden className="h-8 w-1 rounded-full" style={{ background: c }} />
                      {d && <DriverAvatar firstName={d.firstName} lastName={d.lastName} headshotUrl={d.headshotUrl} teamColor={c} size={32} />}
                      <span className="flex flex-col">
                        <span lang="en" className="font-medium text-primary">
                          {d ? `${d.firstName} ${d.lastName}` : s.driverId}
                        </span>
                        <span lang="en" className="text-xs text-muted">{t?.name}</span>
                      </span>
                    </Link>
                  </th>
                  <td className={`${td} text-right font-mono tabular-nums`}>{s.wins || "·"}</td>
                  <td className={`${td} text-right font-mono tabular-nums`}>{s.podiums || "·"}</td>
                  <td className={`${td} text-right font-mono font-bold tabular-nums`}>{formatPoints(s.points)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </DataPanel>

      <DataPanel id="takimlar-sampiyonasi" eyebrow={`${data.year} sezonu`} title="Takımlar">
        <table className="w-full text-sm">
          <caption className="sr-only">{data.year} takımlar şampiyonası</caption>
          <thead>
            <tr className="border-b border-subtle">
              <th scope="col" className={th}>Sıra</th>
              <th scope="col" className={th}>Takım</th>
              <th scope="col" className={`${th} text-right`}>Galibiyet</th>
              <th scope="col" className={`${th} text-right`}>Puan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-subtle">
            {teams.map((s) => {
              const t = data.teams[s.teamId];
              return (
                <tr key={s.teamId} className="hover:bg-raised">
                  <td className={`${td} font-mono tabular-nums text-muted`}>{s.position}</td>
                  <th scope="row" className={`${td} text-left font-normal`}>
                    <Link href={`/takim/${encodeURIComponent(s.teamId)}`} className="flex min-h-11 items-center gap-3 underline-offset-4 hover:underline">
                      <span aria-hidden className="h-6 w-1.5 rounded-full" style={{ background: teamColor(t?.colorHex) }} />
                      <span lang="en" className="font-medium text-primary">{t?.name ?? s.teamId}</span>
                    </Link>
                  </th>
                  <td className={`${td} text-right font-mono tabular-nums`}>{s.wins || "·"}</td>
                  <td className={`${td} text-right font-mono font-bold tabular-nums`}>{formatPoints(s.points)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </DataPanel>
    </div>
  );
}
