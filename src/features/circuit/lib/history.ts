/**
 * Pure helpers for the circuit page (CLAUDE.md §4.3): calendar history, poles,
 * podiums, records and incidents. No data access, so they are unit tested
 * with synthetic (örnek) data in history.test.ts.
 *
 * Inputs are the Ergast-compatible shapes Jolpica returns (all strings).
 */
import type { JDriver, JRace } from "@/server/ingest/jolpica";

export type PersonRef = { id: string; firstName: string; lastName: string; code: string | null };
export type TeamRef = { id: string; name: string };

/** One driver line of a race at the circuit (winner, P2, pole, fastest lap…). */
export type HistoryRow = {
  year: number;
  round: number;
  raceName: string;
  date: string;
  driver: PersonRef;
  team: TeamRef;
  position: number | null;
  grid: number | null;
  laps: number | null;
  status: string | null;
  /** Race time / gap, or qualifying time for poles. */
  time: string | null;
  fastestLap: { lap: number | null; time: string | null; ms: number | null } | null;
};

const num = (s: string | undefined | null): number | null => {
  if (s == null || s === "") return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};

/** "1:21.046" → 81046, "59.123" → 59123. */
export function parseLapTime(text: string | null | undefined): number | null {
  if (!text) return null;
  const m = /^(?:(\d+):)?(\d{1,2}(?:\.\d+)?)$/.exec(text.trim());
  if (!m) return null;
  const ms = (Number(m[1] ?? 0) * 60 + Number(m[2])) * 1000;
  return Number.isFinite(ms) ? Math.round(ms) : null;
}

/** Flatten race tables (Results or QualifyingResults) into one row per driver line. */
export function flattenRaces(races: JRace[], from: "results" | "qualifying" = "results"): HistoryRow[] {
  const rows: HistoryRow[] = [];
  for (const race of races) {
    const year = Number(race.season);
    const round = Number(race.round);
    const base = { year, round, raceName: race.raceName, date: race.date };
    if (from === "qualifying") {
      for (const q of race.QualifyingResults ?? []) {
        rows.push({
          ...base,
          driver: person(q.Driver),
          team: { id: q.Constructor.constructorId, name: q.Constructor.name },
          position: num(q.position),
          grid: null,
          laps: null,
          status: null,
          time: q.Q3 || q.Q2 || q.Q1 || null,
          fastestLap: null,
        });
      }
      continue;
    }
    for (const r of race.Results ?? []) {
      const flTime = r.FastestLap?.Time?.time ?? null;
      rows.push({
        ...base,
        driver: person(r.Driver),
        team: { id: r.Constructor.constructorId, name: r.Constructor.name },
        position: num(r.position),
        grid: num(r.grid),
        laps: num(r.laps),
        status: r.status ?? null,
        time: r.Time?.time ?? null,
        fastestLap: r.FastestLap
          ? { lap: num(r.FastestLap.lap), time: flTime, ms: parseLapTime(flTime) }
          : null,
      });
    }
  }
  return rows;
}

function person(d: JDriver): PersonRef {
  return { id: d.driverId, firstName: d.givenName, lastName: d.familyName, code: d.code ?? null };
}

/* ───────────── Calendar history ───────────── */

export type YearCell = { year: number; held: boolean };

/**
 * One cell per year from the first race to `until` (default: last race),
 * so gaps such as Bahrain 2011 or Monza 1980 show as empty cells.
 */
export function yearsStrip(heldYears: number[], until?: number): YearCell[] {
  if (heldYears.length === 0) return [];
  const held = new Set(heldYears);
  const first = Math.min(...heldYears);
  const last = Math.max(until ?? -Infinity, ...heldYears);
  const out: YearCell[] = [];
  for (let y = first; y <= last; y++) out.push({ year: y, held: held.has(y) });
  return out;
}

/** Distinct years, oldest first (a circuit can host two races in one year, e.g. Austria 2020). */
export function distinctYears(rows: { year: number }[]): number[] {
  return [...new Set(rows.map((r) => r.year))].sort((a, b) => a - b);
}

/** Years not held between the first and last race. */
export function missingYears(strip: YearCell[]): number[] {
  return strip.filter((c) => !c.held).map((c) => c.year);
}

export type HistoryState = "none" | "new" | "normal";

/** "new" = 1–2 races so far (designed state "Henüz tek yarış düzenlendi"). */
export function historyState(racesHeld: number): HistoryState {
  if (racesHeld <= 0) return "none";
  return racesHeld <= 2 ? "new" : "normal";
}

/* ───────────── Poles and podiums ───────────── */

/** Unique key of one race: a circuit may host two races in a season. */
export const raceKey = (r: { year: number; round: number }) => `${r.year}-${r.round}`;

export type PoleRow = HistoryRow & { source: "qualifying" | "grid" };

/**
 * Pole per race, newest first. Qualifying P1 where Jolpica has it (1994+),
 * otherwise the driver who started from grid 1 (no time).
 */
export function buildPoles(qualifyingP1: HistoryRow[], gridOne: HistoryRow[]): PoleRow[] {
  const byRace = new Map<string, PoleRow>();
  for (const g of gridOne) byRace.set(raceKey(g), { ...g, time: null, source: "grid" });
  for (const q of qualifyingP1) {
    if (q.position !== 1) continue;
    byRace.set(raceKey(q), { ...q, source: "qualifying" });
  }
  return [...byRace.values()].sort(newestFirst);
}

export type PodiumYear = {
  year: number;
  round: number;
  raceName: string;
  date: string;
  /** [P1, P2, P3]; a place can be missing in odd early races. */
  places: (HistoryRow | null)[];
};

/** Podium per race, newest first. */
export function buildPodiums(p1: HistoryRow[], p2: HistoryRow[], p3: HistoryRow[]): PodiumYear[] {
  const byRace = new Map<string, PodiumYear>();
  const put = (rows: HistoryRow[], i: number) => {
    for (const r of rows) {
      const key = raceKey(r);
      const entry =
        byRace.get(key) ??
        ({ year: r.year, round: r.round, raceName: r.raceName, date: r.date, places: [null, null, null] } as PodiumYear);
      // Shared drives (1950s) can list two drivers for one place: keep the first.
      if (!entry.places[i]) entry.places[i] = r;
      byRace.set(key, entry);
    }
  };
  put(p1, 0);
  put(p2, 1);
  put(p3, 2);
  return [...byRace.values()].sort(newestFirst);
}

function newestFirst(a: { year: number; round: number }, b: { year: number; round: number }) {
  return b.year - a.year || b.round - a.round;
}

/* ───────────── Leaders and records ───────────── */

export type Leader = {
  id: string;
  name: string;
  count: number;
  years: number[];
};

/**
 * Count rows per key, most first. Ties go to whoever reached the count first
 * (earliest last year), then by name, so the order is stable.
 */
export function leaders<T extends { year: number }>(
  rows: T[],
  key: (r: T) => string,
  name: (r: T) => string,
): Leader[] {
  const map = new Map<string, Leader>();
  for (const r of rows) {
    const k = key(r);
    const l = map.get(k) ?? { id: k, name: name(r), count: 0, years: [] };
    l.count++;
    l.years.push(r.year);
    map.set(k, l);
  }
  return [...map.values()]
    .map((l) => ({ ...l, years: [...l.years].sort((a, b) => a - b) }))
    .sort(
      (a, b) =>
        b.count - a.count ||
        Math.max(...a.years) - Math.max(...b.years) ||
        a.name.localeCompare(b.name, "tr"),
    );
}

const driverName = (r: HistoryRow) => `${r.driver.firstName} ${r.driver.lastName}`;

export const byDriver = (rows: HistoryRow[]) => leaders(rows, (r) => r.driver.id, driverName);
export const byTeam = (rows: HistoryRow[]) => leaders(rows, (r) => r.team.id, (r) => r.team.name);

/** Fastest race lap ever set at the circuit (only races with lap times, 2004+). */
export function fastestRaceLap(rows: HistoryRow[]): HistoryRow | null {
  let best: HistoryRow | null = null;
  for (const r of rows) {
    const ms = r.fastestLap?.ms;
    if (ms == null) continue;
    if (!best || ms < best.fastestLap!.ms!) best = r;
  }
  return best;
}

export type CircuitRecords = {
  fastestLap: HistoryRow | null;
  mostWins: Leader | null;
  mostWinsTeam: Leader | null;
  mostPoles: Leader | null;
  mostPodiums: Leader | null;
};

export function buildRecords(input: {
  winners: HistoryRow[];
  podiumRows: HistoryRow[];
  poles: PoleRow[];
  fastest: HistoryRow[];
}): CircuitRecords {
  return {
    fastestLap: fastestRaceLap(input.fastest),
    mostWins: byDriver(input.winners)[0] ?? null,
    mostWinsTeam: byTeam(input.winners)[0] ?? null,
    mostPoles: byDriver(input.poles)[0] ?? null,
    mostPodiums: byDriver(input.podiumRows)[0] ?? null,
  };
}

/* ───────────── Incidents ───────────── */

export type IncidentType = "red" | "sc" | "vsc" | "penalty" | "crash" | "dnf";

export type Incident = {
  type: IncidentType;
  lap: number | null;
  /** Short driver labels (code or surname). */
  drivers: string[];
  /** Short Turkish description (status reasons kept in English when unknown). */
  text: string;
};

export type RaceControlLike = {
  lap_number: number | null;
  category: string;
  flag: string | null;
  scope?: string | null;
  message: string;
};

/**
 * Red flags, safety cars, VSCs and penalties from OpenF1 race_control
 * (2023+). Only the start of each period is an incident.
 */
export function incidentsFromRaceControl(messages: RaceControlLike[]): Incident[] {
  const out: Incident[] = [];
  for (const m of messages) {
    const text = m.message.toUpperCase();
    const lap = m.lap_number ?? null;
    if (m.category === "Flag" && m.flag === "RED" && m.scope !== "Sector") {
      out.push({ type: "red", lap, drivers: [], text: "Kırmızı bayrak, yarış durduruldu" });
    } else if (m.category === "SafetyCar" && text.includes("DEPLOYED")) {
      const vsc = text.includes("VSC") || text.includes("VIRTUAL");
      out.push(
        vsc
          ? { type: "vsc", lap, drivers: [], text: "Sanal güvenlik aracı" }
          : { type: "sc", lap, drivers: [], text: "Güvenlik aracı piste çıktı" },
      );
    } else if (text.includes("PENALTY") && !/NO FURTHER|NO PENALTY|SERVED/.test(text)) {
      const p = parsePenalty(m.message);
      if (p) out.push({ type: "penalty", lap, drivers: p.drivers, text: p.text });
    }
  }
  return out.sort(byLap);
}

/**
 * "FIA STEWARDS: 5 SECOND TIME PENALTY FOR CAR 11 (PER) - CAUSING A COLLISION"
 * → { drivers: ["PER"], text: "5 sn ceza: causing a collision" }
 */
export function parsePenalty(message: string): { drivers: string[]; text: string } | null {
  const msg = message.replace(/^FIA STEWARDS:\s*/i, "");
  const what = /^(.*?PENALTY)\s+FOR\s+CAR\s+\d+\s*\(([A-Z]{3})\)\s*(?:[-–]\s*(.*))?$/i.exec(msg);
  if (!what) return null;
  const [, kind, code, reason] = what;
  const label = penaltyLabel(kind);
  return { drivers: [code.toUpperCase()], text: reason ? `${label}: ${reason.toLowerCase()}` : label };
}

function penaltyLabel(kind: string): string {
  const k = kind.toUpperCase();
  const sec = /(\d+)\s*SECOND/.exec(k);
  if (k.includes("DRIVE THROUGH")) return "Pitten geçiş cezası";
  if (k.includes("STOP") && k.includes("GO")) return `${sec ? `${sec[1]} sn ` : ""}dur-kalk cezası`;
  if (sec) return `${sec[1]} sn ceza`;
  if (k.includes("GRID")) return "Grid cezası";
  return "Ceza";
}

const FINISHED = /^(Finished|Lapped|\+\d+ Laps?)$/i;
const NOT_IN_RACE = /^(Did not qualify|Did not prequalify|Not classified|Excluded)$/i;
const CRASH = /accident|collision|crash|spun|damage/i;

const STATUS_TR: Record<string, string> = {
  Retired: "Yarış dışı kaldı",
  Accident: "Kaza",
  Collision: "Çarpışma",
  "Collision damage": "Çarpışma hasarı",
  "Spun off": "Pistten çıktı",
  Damage: "Hasar",
  Engine: "Motor arızası",
  "Power Unit": "Güç ünitesi arızası",
  Gearbox: "Şanzıman arızası",
  Transmission: "Aktarma arızası",
  Hydraulics: "Hidrolik arızası",
  Brakes: "Fren arızası",
  Suspension: "Süspansiyon arızası",
  Electrical: "Elektrik arızası",
  Electronics: "Elektronik arıza",
  "Power loss": "Güç kaybı",
  Overheating: "Aşırı ısınma",
  "Water pressure": "Su basıncı",
  "Oil leak": "Yağ kaçağı",
  "Fuel pressure": "Yakıt basıncı",
  Wheel: "Tekerlek",
  Puncture: "Lastik patlağı",
  Tyre: "Lastik",
  Withdrew: "Çekildi",
  "Did not start": "Start almadı",
  Disqualified: "Diskalifiye",
};

/** Turkish label of a Jolpica status; unknown reasons are returned as they are. */
export function statusLabel(status: string): string {
  return STATUS_TR[status] ?? status;
}

/**
 * Retirements (and DSQ as a penalty) from a race classification. `laps` is
 * laps completed, so the car stopped on lap laps + 1.
 */
export function incidentsFromResults(rows: HistoryRow[]): Incident[] {
  const out: Incident[] = [];
  for (const r of rows) {
    const status = r.status?.trim();
    if (!status || FINISHED.test(status) || NOT_IN_RACE.test(status)) continue;
    const who = r.driver.code ?? r.driver.lastName;
    const dns = /did not start|withdrew/i.test(status);
    const lap = dns || r.laps == null ? null : r.laps + 1;
    if (/disqualified/i.test(status)) {
      out.push({ type: "penalty", lap: null, drivers: [who], text: "Diskalifiye edildi" });
    } else {
      out.push({ type: CRASH.test(status) ? "crash" : "dnf", lap, drivers: [who], text: statusLabel(status) });
    }
  }
  return out.sort(byLap);
}

function byLap(a: Incident, b: Incident) {
  return (a.lap ?? Infinity) - (b.lap ?? Infinity);
}

export type IncidentYear = {
  year: number;
  round: number;
  raceName: string;
  /** "detailed" = race control + retirements (2023+), "retirements" = Jolpica status only. */
  detail: "detailed" | "retirements";
  incidents: Incident[];
};

/** Retirements of one race grouped for the timeline (pre-OpenF1 years). */
export function retirementYears(rows: HistoryRow[]): IncidentYear[] {
  const byRace = new Map<string, HistoryRow[]>();
  for (const r of rows) byRace.set(raceKey(r), [...(byRace.get(raceKey(r)) ?? []), r]);
  return [...byRace.values()]
    .map((rs) => ({
      year: rs[0].year,
      round: rs[0].round,
      raceName: rs[0].raceName,
      detail: "retirements" as const,
      incidents: incidentsFromResults(rs),
    }))
    .sort(newestFirst);
}
