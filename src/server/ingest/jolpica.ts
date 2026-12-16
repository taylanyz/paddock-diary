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
