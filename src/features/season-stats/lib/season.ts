/**
 * Season statistics from session results: championship tables, one driver's
 * or one team's season race by race, and teammate head-to-heads. Pure, so it
 * is unit-tested (season.test.ts) and runs anywhere.
 */

export type ResultKind = "RACE" | "SPRINT" | "QUALIFYING";

/** One classified (or not) result of a driver in a session. */
export type SeasonResult = {
  round: number;
  kind: ResultKind;
  driverId: string;
  teamId: string;
  /** null = not classified */
  position: number | null;
  grid: number | null;
  status: string | null;
  points: number;
};

export type DriverStanding = {
  position: number;
  driverId: string;
  /** team of the driver's latest result */
  teamId: string;
  points: number;
  wins: number;
  podiums: number;
  poles: number;
};

export type TeamStanding = {
  position: number;
  teamId: string;
  points: number;
  wins: number;
  podiums: number;
};

/** Race finishing positions used for ties: more wins, then more P2s, and so on. */
function countback(a: number[], b: number[]): number {
  for (let p = 1; p <= 30; p++) {
    const d = b.filter((x) => x === p).length - a.filter((x) => x === p).length;
    if (d) return d;
  }
  return 0;
}

/** Drivers' championship from race and sprint points; ties by countback of race finishes. */
export function driverStandings(results: SeasonResult[]): DriverStanding[] {
  const rows = new Map<string, Omit<DriverStanding, "position"> & { finishes: number[]; lastRound: number }>();
  for (const r of results) {
    const row = rows.get(r.driverId) ?? {
      driverId: r.driverId,
      teamId: r.teamId,
      points: 0,
      wins: 0,
      podiums: 0,
      poles: 0,
      finishes: [],
      lastRound: -1,
    };
    if (r.round >= row.lastRound) {
      row.lastRound = r.round;
      row.teamId = r.teamId;
    }
    if (r.kind !== "QUALIFYING") row.points += r.points;
    if (r.kind === "RACE" && r.position != null) {
      row.finishes.push(r.position);
      if (r.position === 1) row.wins++;
      if (r.position <= 3) row.podiums++;
    }
    if (r.kind === "QUALIFYING" && r.position === 1) row.poles++;
    rows.set(r.driverId, row);
  }
  return [...rows.values()]
    .sort((a, b) => b.points - a.points || countback(a.finishes, b.finishes) || a.driverId.localeCompare(b.driverId))
    .map((row, i) => ({
      position: i + 1,
      driverId: row.driverId,
      teamId: row.teamId,
      points: row.points,
      wins: row.wins,
      podiums: row.podiums,
      poles: row.poles,
    }));
}

/** Constructors' championship: points of both cars, race and sprint. */
export function teamStandings(results: SeasonResult[]): TeamStanding[] {
  const rows = new Map<string, Omit<TeamStanding, "position"> & { finishes: number[] }>();
  for (const r of results) {
    if (r.kind === "QUALIFYING") continue;
    const row = rows.get(r.teamId) ?? { teamId: r.teamId, points: 0, wins: 0, podiums: 0, finishes: [] };
    row.points += r.points;
    if (r.kind === "RACE" && r.position != null) {
      row.finishes.push(r.position);
      if (r.position === 1) row.wins++;
      if (r.position <= 3) row.podiums++;
    }
    rows.set(r.teamId, row);
  }
  return [...rows.values()]
    .sort((a, b) => b.points - a.points || countback(a.finishes, b.finishes) || a.teamId.localeCompare(b.teamId))
    .map((row, i) => ({ position: i + 1, teamId: row.teamId, points: row.points, wins: row.wins, podiums: row.podiums }));
}

/** A race that did not end with a classified finish, or a "Retired"-type status. */
export function isDnf(r: Pick<SeasonResult, "position" | "status">): boolean {
  if (r.position == null) return true;
  const s = (r.status ?? "").toLowerCase();
  return s !== "" && !s.startsWith("finished") && !s.startsWith("+") && !s.includes("lap");
}

export type RoundLine = {
  round: number;
  quali: number | null;
  grid: number | null;
  race: number | null;
  raceStatus: string | null;
  dnf: boolean;
  sprint: number | null;
  /** race + sprint points of this round */
  points: number;
  /** championship points after this round */
  total: number;
};

/** One driver's season round by round (rounds without any result are skipped). */
export function driverRounds(results: SeasonResult[], driverId: string): RoundLine[] {
  const mine = results.filter((r) => r.driverId === driverId);
  const rounds = [...new Set(mine.map((r) => r.round))].sort((a, b) => a - b);
  let total = 0;
  return rounds.map((round) => {
    const at = (k: ResultKind) => mine.find((r) => r.round === round && r.kind === k);
    const race = at("RACE");
    const sprint = at("SPRINT");
    const points = (race?.points ?? 0) + (sprint?.points ?? 0);
    total += points;
    return {
      round,
      quali: at("QUALIFYING")?.position ?? null,
      grid: race?.grid ?? null,
      race: race?.position ?? null,
      raceStatus: race?.status ?? null,
      dnf: race ? isDnf(race) : false,
      sprint: sprint?.position ?? null,
      points,
      total,
    };
  });
}

export type DriverSummary = {
  races: number;
  points: number;
  wins: number;
  podiums: number;
  poles: number;
  pointsFinishes: number;
  dnfs: number;
  bestFinish: number | null;
  avgQuali: number | null;
  avgFinish: number | null;
  /** grid → finish, summed over classified races with a grid slot */
  positionsGained: number;
  sprintPoints: number;
};

const avg = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null);

export function summarize(lines: RoundLine[], results: SeasonResult[], driverId: string): DriverSummary {
  const races = lines.filter((l) => l.race != null || l.raceStatus != null || l.dnf);
  const classified = lines.map((l) => l.race).filter((x): x is number => x != null);
  const sprintPoints = results
    .filter((r) => r.driverId === driverId && r.kind === "SPRINT")
    .reduce((s, r) => s + r.points, 0);
  return {
    races: races.length,
    points: lines.at(-1)?.total ?? 0,
    wins: classified.filter((p) => p === 1).length,
    podiums: classified.filter((p) => p <= 3).length,
    poles: lines.filter((l) => l.quali === 1).length,
    pointsFinishes: classified.filter((p) => p <= 10).length,
    dnfs: lines.filter((l) => l.dnf).length,
    bestFinish: classified.length ? Math.min(...classified) : null,
    avgQuali: avg(lines.map((l) => l.quali).filter((x): x is number => x != null)),
    avgFinish: avg(classified),
    positionsGained: lines.reduce((s, l) => (l.race != null && l.grid ? s + (l.grid - l.race) : s), 0),
    sprintPoints,
  };
}

export type Duel = {
  teammateId: string;
  teamId: string;
  /** rounds where both took part */
  rounds: number;
  quali: [number, number];
  race: [number, number];
  points: [number, number];
};

/**
 * Head-to-head with each teammate (same team, same round). Qualifying counts
 * when both have a position; races when both are classified.
 */
export function teammateDuels(results: SeasonResult[], driverId: string): Duel[] {
  const mine = results.filter((r) => r.driverId === driverId);
  const duels = new Map<string, Duel>();
  for (const m of mine) {
    const mates = results.filter(
      (r) => r.round === m.round && r.kind === m.kind && r.teamId === m.teamId && r.driverId !== driverId,
    );
    for (const t of mates) {
      const key = `${t.driverId}|${t.teamId}`;
      const d = duels.get(key) ?? {
        teammateId: t.driverId,
        teamId: t.teamId,
        rounds: 0,
        quali: [0, 0],
        race: [0, 0],
        points: [0, 0],
      };
      if (m.kind === "QUALIFYING") {
        d.rounds++;
        if (m.position != null && t.position != null) d.quali[m.position < t.position ? 0 : 1]++;
      } else {
        d.points[0] += m.points;
        d.points[1] += t.points;
        if (m.kind === "RACE" && m.position != null && t.position != null) d.race[m.position < t.position ? 0 : 1]++;
      }
      duels.set(key, d);
    }
  }
  return [...duels.values()].sort((a, b) => b.rounds - a.rounds);
}

export type TeamRound = {
  round: number;
  /** race finishing positions of the team's cars, by driver */
  cars: { driverId: string; race: number | null; dnf: boolean }[];
  points: number;
  total: number;
  oneTwo: boolean;
};

/** One team's season round by round. */
export function teamRounds(results: SeasonResult[], teamId: string): TeamRound[] {
  const mine = results.filter((r) => r.teamId === teamId);
  const rounds = [...new Set(mine.map((r) => r.round))].sort((a, b) => a - b);
  let total = 0;
  return rounds.map((round) => {
    const races = mine.filter((r) => r.round === round && r.kind === "RACE");
    const points = mine
      .filter((r) => r.round === round && r.kind !== "QUALIFYING")
      .reduce((s, r) => s + r.points, 0);
    total += points;
    const pos = races.map((r) => r.position).filter((x): x is number => x != null).sort((a, b) => a - b);
    return {
      round,
      cars: races
        .map((r) => ({ driverId: r.driverId, race: r.position, dnf: isDnf(r) }))
        .sort((a, b) => (a.race ?? 99) - (b.race ?? 99)),
      points,
      total,
      oneTwo: pos[0] === 1 && pos[1] === 2,
    };
  });
}

/** Points a driver (or team) had after each round: [round, total][]. */
export function cumulative(lines: { round: number; total: number }[]): [number, number][] {
  return lines.map((l) => [l.round, l.total]);
}

/** Championship leader's running total per round, for the comparison line. */
export function leaderSeries(results: SeasonResult[], by: "driver" | "team"): { id: string; series: [number, number][] } | null {
  const table = by === "driver" ? driverStandings(results) : teamStandings(results);
  const top = table[0];
  if (!top) return null;
  const id = by === "driver" ? (top as DriverStanding).driverId : (top as TeamStanding).teamId;
  const lines =
    by === "driver" ? driverRounds(results, id) : teamRounds(results, id).map((r) => ({ round: r.round, total: r.total }));
  return { id, series: cumulative(lines) };
}

/** "1." style ordinal-free position text, "DNF" for retirements, "—" when absent. */
export function finishText(pos: number | null, dnf: boolean): string {
  if (dnf) return "DNF";
  return pos == null ? "—" : `P${pos}`;
}

/** Turkish number: 2.5 → "2,5", 18 → "18". */
export function formatPoints(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(".", ",");
}
