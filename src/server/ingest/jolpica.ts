import { fetchJson, type FetchOptions } from "./http";

/** Subset of the Ergast-compatible response shapes we use. All values are strings. */
export type JDriver = {
  driverId: string;
  permanentNumber?: string;
  code?: string;
  givenName: string;
  familyName: string;
  nationality?: string;
};
export type JConstructor = { constructorId: string; name: string; nationality?: string };
export type JCircuit = {
  circuitId: string;
  circuitName: string;
  Location?: { lat?: string; long?: string; locality?: string; country?: string };
};
export type JDateTime = { date: string; time?: string };
export type JRace = {
  season: string;
  round: string;
  raceName: string;
  Circuit: JCircuit;
  date: string;
  time?: string;
  FirstPractice?: JDateTime;
  SecondPractice?: JDateTime;
  ThirdPractice?: JDateTime;
  Qualifying?: JDateTime;
  Sprint?: JDateTime;
  SprintQualifying?: JDateTime;
  SprintShootout?: JDateTime;
  Results?: JResult[];
  SprintResults?: JResult[];
  QualifyingResults?: JQualifyingResult[];
};
export type JResult = {
  number?: string;
  position?: string;
  positionText?: string;
  points?: string;
  Driver: JDriver;
  Constructor: JConstructor;
  grid?: string;
  laps?: string;
  status?: string;
  Time?: { millis?: string; time?: string };
  FastestLap?: { rank?: string; lap?: string; Time?: { time?: string } };
};
export type JQualifyingResult = {
  number?: string;
  position?: string;
  Driver: JDriver;
  Constructor: JConstructor;
  Q1?: string;
  Q2?: string;
  Q3?: string;
};

type MRData<K extends string, V> = {
  MRData: { total: string; limit: string; offset: string } & { [key in K]: V };
};

const PAGE = 100; // Jolpica maximum

/** Fetch every page of a race-table endpoint and merge races split across pages. */
async function fetchRaceTable(path: string, opts: FetchOptions): Promise<JRace[]> {
  const byRound = new Map<string, JRace>();
  for (let offset = 0; ; offset += PAGE) {
    const sep = path.includes("?") ? "&" : "?";
    const data = await fetchJson<MRData<"RaceTable", { Races: JRace[] }>>(
      "JOLPICA",
      `${path}${sep}limit=${PAGE}&offset=${offset}`,
      opts,
    );
    for (const race of data.MRData.RaceTable?.Races ?? []) {
      const prev = byRound.get(race.round);
      if (!prev) {
        byRound.set(race.round, race);
        continue;
      }
      for (const key of ["Results", "SprintResults", "QualifyingResults"] as const) {
        if (race[key]) (prev[key] as unknown[]) = [...(prev[key] ?? []), ...race[key]];
      }
    }
    if (offset + PAGE >= Number(data.MRData.total)) break;
  }
  return [...byRound.values()].sort((a, b) => Number(a.round) - Number(b.round));
}

export const jolpica = {
  schedule: (year: number, opts: FetchOptions = {}) => fetchRaceTable(`/${year}/races/`, opts),
  raceResults: (year: number, opts: FetchOptions = {}) => fetchRaceTable(`/${year}/results/`, opts),
  qualifying: (year: number, opts: FetchOptions = {}) =>
    fetchRaceTable(`/${year}/qualifying/`, opts),
  sprint: (year: number, opts: FetchOptions = {}) => fetchRaceTable(`/${year}/sprint/`, opts),

  /** Year of the first championship race held at a circuit (Jolpica sorts races oldest first). */
  async firstRaceYear(circuitId: string, opts: FetchOptions = {}): Promise<number | null> {
    const data = await fetchJson<MRData<"RaceTable", { Races: JRace[] }>>(
      "JOLPICA",
      `/circuits/${encodeURIComponent(circuitId)}/races/?limit=1`,
      opts,
    );
    const season = Number(data.MRData.RaceTable?.Races?.[0]?.season);
    return Number.isInteger(season) ? season : null;
  },

  async drivers(year: number, opts: FetchOptions = {}): Promise<JDriver[]> {
    const data = await fetchJson<MRData<"DriverTable", { Drivers: JDriver[] }>>(
      "JOLPICA",
      `/${year}/drivers/?limit=${PAGE}`,
      opts,
    );
    return data.MRData.DriverTable?.Drivers ?? [];
  },

  async constructors(year: number, opts: FetchOptions = {}): Promise<JConstructor[]> {
    const data = await fetchJson<MRData<"ConstructorTable", { Constructors: JConstructor[] }>>(
      "JOLPICA",
      `/${year}/constructors/?limit=${PAGE}`,
      opts,
    );
    return data.MRData.ConstructorTable?.Constructors ?? [];
  },
};

/* ───────────── Circuit history (pist sayfası, Phase 4) ─────────────
 * Circuit-wide race tables span many seasons, so races are merged by
 * season + round (fetchRaceTable merges by round only, which is right for
 * single-season tables). Every response goes through ApiCache.
 */

async function fetchCircuitRaceTable(path: string, opts: FetchOptions): Promise<JRace[]> {
  const byKey = new Map<string, JRace>();
  for (let offset = 0; ; offset += PAGE) {
    const sep = path.includes("?") ? "&" : "?";
    const data = await fetchJson<MRData<"RaceTable", { Races: JRace[] }>>(
      "JOLPICA",
      `${path}${sep}limit=${PAGE}&offset=${offset}`,
      opts,
    );
    for (const race of data.MRData.RaceTable?.Races ?? []) {
      const key = `${race.season}-${race.round}`;
      const prev = byKey.get(key);
      if (!prev) {
        byKey.set(key, race);
        continue;
      }
      for (const k of ["Results", "QualifyingResults"] as const) {
        if (race[k]) (prev[k] as unknown[]) = [...(prev[k] ?? []), ...race[k]];
      }
    }
    if (offset + PAGE >= Number(data.MRData.total)) break;
  }
  return [...byKey.values()].sort(
    (a, b) => Number(a.season) - Number(b.season) || Number(a.round) - Number(b.round),
  );
}

const cid = (circuitId: string) => encodeURIComponent(circuitId);

export const jolpicaCircuit = {
  /** Every race at the circuit with the driver who finished in `position` (1, 2 or 3). One request. */
  resultsAt: (circuitId: string, position: 1 | 2 | 3, opts: FetchOptions = {}) =>
    fetchCircuitRaceTable(`/circuits/${cid(circuitId)}/results/${position}/`, opts),
  /** Qualifying P1 per race (Jolpica has qualifying from 1994 on). One request. */
  poles: (circuitId: string, opts: FetchOptions = {}) =>
    fetchCircuitRaceTable(`/circuits/${cid(circuitId)}/qualifying/1/`, opts),
  /** Race result of the driver who started from grid 1 (pole stand-in before 1994). One request. */
  gridOne: (circuitId: string, opts: FetchOptions = {}) =>
    fetchCircuitRaceTable(`/circuits/${cid(circuitId)}/grid/1/results/`, opts),
  /** Race result of the fastest-lap holder (lap times from 2004 on). One request. */
  fastestLaps: (circuitId: string, opts: FetchOptions = {}) =>
    fetchCircuitRaceTable(`/circuits/${cid(circuitId)}/fastest/1/results/`, opts),
  /** Full classification of one year's race at the circuit (retirements). One request. */
  raceAt: (year: number, circuitId: string, opts: FetchOptions = {}) =>
    fetchCircuitRaceTable(`/${year}/circuits/${cid(circuitId)}/results/`, opts),
  /**
   * Number of championship races at the circuit (incl. ones already on a
   * published calendar). Same URL as `jolpica.firstRaceYear`, so after the
   * season import this is a cache hit.
   */
  async raceCount(circuitId: string, opts: FetchOptions = {}): Promise<number | null> {
    const data = await fetchJson<MRData<"RaceTable", { Races: JRace[] }>>(
      "JOLPICA",
      `/circuits/${cid(circuitId)}/races/?limit=1`,
      opts,
    );
    const total = Number(data.MRData.total);
    return Number.isInteger(total) ? total : null;
  },
};
