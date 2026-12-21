import { cacheLife } from "next/cache";
import { db } from "@/lib/db";
import { jolpicaCircuit } from "@/server/ingest/jolpica";
import { openf1 } from "@/server/ingest/openf1";
import { isSampleId } from "@/server/queries/sample";
import {
  buildPodiums,
  buildPoles,
  buildRecords,
  byDriver,
  byTeam,
  distinctYears,
  flattenRaces,
  incidentsFromRaceControl,
  incidentsFromResults,
  raceKey,
  retirementYears,
  yearsStrip,
  type CircuitRecords,
  type HistoryRow,
  type IncidentYear,
  type Leader,
  type PodiumYear,
  type PoleRow,
  type YearCell,
} from "./lib/history";

/* ───────────── /pist list ───────────── */

export type CircuitListItem = {
  id: string;
  name: string;
  locality: string | null;
  country: string | null;
  trackOutline: unknown;
  /** Championship races held (Jolpica), null if unknown. */
  raceCount: number | null;
  /** Latest meeting at the circuit in our DB, for calendar order. */
  latest: { seasonYear: number; round: number } | null;
};

/**
 * Circuits in our DB, in calendar order of their latest meeting. Race counts
 * come from `/circuits/{id}/races/?limit=1`, which the season import already
 * cached, so this normally makes no network request.
 */
export async function getCircuitList(): Promise<CircuitListItem[]> {
  const circuits = await db.circuit.findMany({
    select: {
      id: true,
      name: true,
      locality: true,
      country: true,
      trackOutline: true,
      meetings: { select: { seasonYear: true, round: true }, orderBy: [{ seasonYear: "desc" }, { round: "desc" }], take: 1 },
    },
  });
  const items = await Promise.all(
    circuits.map(async (c) => {
      let raceCount: number | null = null;
      try {
        raceCount = await jolpicaCircuit.raceCount(c.id);
      } catch (err) {
        console.error(`circuit list: race count ${c.id}`, err);
      }
      return {
        id: c.id,
        name: c.name,
        locality: c.locality,
        country: c.country,
        trackOutline: c.trackOutline,
        raceCount,
        latest: c.meetings[0] ?? null,
      };
    }),
  );
  return items.sort(
    (a, b) =>
      (b.latest?.seasonYear ?? 0) - (a.latest?.seasonYear ?? 0) ||
      (a.latest?.round ?? 99) - (b.latest?.round ?? 99) ||
      a.name.localeCompare(b.name, "tr"),
  );
}

/* ───────────── /pist/[id] overview (DB) ───────────── */

export async function getCircuitName(circuitId: string): Promise<string | null> {
  const c = await db.circuit.findUnique({ where: { id: circuitId }, select: { name: true } });
  return c?.name ?? null;
}

export type CircuitMeeting = {
  id: string;
  seasonYear: number;
  round: number;
  name: string;
  startDate: Date;
  endDate: Date | null;
  raceStartsAt: Date | null;
  raceDone: boolean;
  laps: number | null;
  isSample: boolean;
};

export async function getCircuitOverview(circuitId: string) {
  const circuit = await db.circuit.findUnique({
    where: { id: circuitId },
    include: {
      meetings: {
        orderBy: [{ seasonYear: "desc" }, { round: "desc" }],
        select: {
          id: true,
          seasonYear: true,
          round: true,
          name: true,
          startDate: true,
          endDate: true,
          sessions: {
            where: { type: "RACE" },
            select: {
              startsAt: true,
              results: { where: { position: 1 }, select: { laps: true } },
              _count: { select: { results: true } },
            },
          },
        },
      },
    },
  });
  if (!circuit) return null;
  const meetings: CircuitMeeting[] = circuit.meetings.map((m) => {
    const race = m.sessions[0];
    return {
      id: m.id,
      seasonYear: m.seasonYear,
      round: m.round,
      name: m.name,
      startDate: m.startDate,
      endDate: m.endDate,
      raceStartsAt: race?.startsAt ?? null,
      raceDone: (race?._count.results ?? 0) > 0,
      laps: race?.results[0]?.laps ?? null,
      isSample: isSampleId(m.id),
    };
  });
  return { ...circuit, meetings };
}

export type CircuitOverview = NonNullable<Awaited<ReturnType<typeof getCircuitOverview>>>;

/**
 * Where the "race week" link points: the meeting of this week if there is one
 * (from 3 days before start to 1 day after the end), else the latest meeting
 * whose race is done, else the next one.
 */
export function pickWeek(meetings: CircuitMeeting[], now = new Date()) {
  const DAY = 86_400_000;
  const t = now.getTime();
  const thisWeek = meetings.find(
    (m) => m.startDate.getTime() - 3 * DAY <= t && t <= (m.endDate ?? m.startDate).getTime() + DAY,
  );
  const last = meetings.find((m) => m.raceDone) ?? null;
  const next =
    [...meetings].reverse().find((m) => !m.raceDone && (m.endDate ?? m.startDate).getTime() + DAY >= t) ?? null;
  return { thisWeek: thisWeek ?? null, last, next };
}

/* ───────────── History (Jolpica, cached) ───────────── */

export type CircuitHistory = {
  /** Distinct race count (two races in one season count twice). */
  races: number;
  heldYears: number[];
  strip: YearCell[];
  poles: PoleRow[];
  podiums: PodiumYear[];
  records: CircuitRecords;
  poleLeaders: Leader[];
  winLeaders: Leader[];
  teamWinLeaders: Leader[];
  podiumLeaders: Leader[];
  /** Retirements of the latest races that have no OpenF1 detail. */
  retirements: IncidentYear[];
};

/** How many pre-OpenF1-detail races get a retirements card (one request each). */
const RETIREMENT_RACES = 3;

/**
 * Whole history of a circuit from Jolpica: 6 requests (P1, P2, P3, qualifying
 * P1, grid 1, fastest lap) plus up to 3 per-year classifications for
 * retirements, all through ApiCache. `latestYear` is the latest season with a
 * finished race in our DB: if Jolpica's cached answer is older, it is fetched
 * again once (and the new year makes a new cache entry here).
 * `detailedYears` are covered by OpenF1 race control and skipped for retirements.
 */
export async function getCircuitHistory(
  circuitId: string,
  latestYear: number | null,
  detailedYears: number[],
): Promise<CircuitHistory> {
  "use cache";
  cacheLife("days");

  let opts = {};
  let winnersRaw = await jolpicaCircuit.resultsAt(circuitId, 1);
  const lastCached = Math.max(0, ...winnersRaw.map((r) => Number(r.season)));
  if (latestYear && lastCached < latestYear) {
    opts = { refresh: true };
    winnersRaw = await jolpicaCircuit.resultsAt(circuitId, 1, opts);
  }

  const [p2Raw, p3Raw, qualiRaw, gridRaw, fastestRaw] = await Promise.all([
    jolpicaCircuit.resultsAt(circuitId, 2, opts),
    jolpicaCircuit.resultsAt(circuitId, 3, opts),
    jolpicaCircuit.poles(circuitId, opts),
    jolpicaCircuit.gridOne(circuitId, opts),
    jolpicaCircuit.fastestLaps(circuitId, opts),
  ]);

  const winners = flattenRaces(winnersRaw);
  const p2 = flattenRaces(p2Raw);
  const p3 = flattenRaces(p3Raw);
  const quali = flattenRaces(qualiRaw, "qualifying");
  const grid = flattenRaces(gridRaw);
  const fastest = flattenRaces(fastestRaw).filter((r) => r.fastestLap?.ms != null);

  const poles = buildPoles(quali, grid);
  const podiums = buildPodiums(winners, p2, p3);
  const podiumRows = [...winners, ...p2, ...p3];
  const heldYears = distinctYears(winners);

  // Retirements for the latest few races not covered by OpenF1 detail.
  const detailed = new Set(detailedYears);
  const retireRaces = [...new Map(winners.map((w) => [raceKey(w), w])).values()]
    .filter((w) => !detailed.has(w.year))
    .sort((a, b) => b.year - a.year || b.round - a.round)
    .slice(0, RETIREMENT_RACES);
  const years = [...new Set(retireRaces.map((r) => r.year))];
  const classified: HistoryRow[] = [];
  for (const y of years) {
    try {
      const rows = flattenRaces(await jolpicaCircuit.raceAt(y, circuitId, opts));
      classified.push(...rows.filter((r) => retireRaces.some((w) => raceKey(w) === raceKey(r))));
    } catch (err) {
      console.error(`circuit history: ${circuitId} ${y} classification`, err);
    }
  }

  return {
    races: new Set(winners.map(raceKey)).size,
    heldYears,
    strip: yearsStrip(heldYears),
    poles,
    podiums,
    records: buildRecords({ winners, podiumRows, poles, fastest }),
    poleLeaders: byDriver(poles).slice(0, 3),
    winLeaders: byDriver(winners).slice(0, 3),
    teamWinLeaders: byTeam(winners).slice(0, 3),
    podiumLeaders: byDriver(podiumRows).slice(0, 3),
    retirements: retirementYears(classified),
  };
}

/* ───────────── Incidents with OpenF1 detail (our DB, 2023+) ───────────── */

/**
 * Races at the circuit that are in our DB (2026 season): retirements from
 * SessionResult plus red flag / SC / VSC / penalties from OpenF1 race_control
 * (one cached request per race, usually already fetched by the race page).
 */
export async function getDetailedIncidents(circuitId: string): Promise<IncidentYear[]> {
  const races = await db.session.findMany({
    where: { type: "RACE", meeting: { circuitId }, results: { some: {} } },
    select: {
      openf1SessionKey: true,
      meeting: { select: { seasonYear: true, round: true, name: true } },
      results: {
        select: {
          position: true,
          grid: true,
          laps: true,
          status: true,
          driver: { select: { id: true, code: true, firstName: true, lastName: true } },
          team: { select: { id: true, name: true } },
        },
      },
    },
  });

  const out: IncidentYear[] = [];
  for (const race of races) {
    const { seasonYear: year, round, name } = race.meeting;
    const rows: HistoryRow[] = race.results.map((r) => ({
      year,
      round,
      raceName: name,
      date: "",
      driver: r.driver,
      team: r.team,
      position: r.position,
      grid: r.grid,
      laps: r.laps,
      status: r.status,
      time: null,
      fastestLap: null,
    }));
    const incidents = incidentsFromResults(rows);
    let detail: IncidentYear["detail"] = "retirements";
    if (race.openf1SessionKey && year >= 2023) {
      try {
        incidents.push(...incidentsFromRaceControl(await openf1.raceControl(race.openf1SessionKey)));
        detail = "detailed";
      } catch (err) {
        console.error(`circuit incidents: race control ${race.openf1SessionKey}`, err);
      }
    }
    incidents.sort((a, b) => (a.lap ?? Infinity) - (b.lap ?? Infinity));
    out.push({ year, round, raceName: name, detail, incidents });
  }
  return out.sort((a, b) => b.year - a.year || b.round - a.round);
}

/* ───────────── My notes at this circuit ───────────── */

export type CircuitNoteWeek = {
  meetingId: string;
  seasonYear: number;
  round: number;
  name: string;
  isSample: boolean;
  score: number | null;
  driverOfTheWeek: string | null;
  notes: { id: string; body: string; sessionType: string | null; lap: number | null }[];
};

/** Notes and race ratings the user wrote for meetings at this circuit, newest first. */
export async function getCircuitNotes(circuitId: string): Promise<CircuitNoteWeek[]> {
  const meetings = await db.meeting.findMany({
    where: { circuitId, OR: [{ notes: { some: {} } }, { rating: { isNot: null } }] },
    orderBy: [{ seasonYear: "desc" }, { round: "desc" }],
    select: {
      id: true,
      seasonYear: true,
      round: true,
      name: true,
      rating: { select: { score: true, driverOfTheWeek: { select: { firstName: true, lastName: true } } } },
      notes: {
        orderBy: { createdAt: "asc" },
        select: { id: true, body: true, lap: true, session: { select: { type: true } } },
      },
    },
  });
  return meetings.map((m) => ({
    meetingId: m.id,
    seasonYear: m.seasonYear,
    round: m.round,
    name: m.name,
    isSample: isSampleId(m.id),
    score: m.rating?.score ?? null,
    driverOfTheWeek: m.rating?.driverOfTheWeek
      ? `${m.rating.driverOfTheWeek.firstName} ${m.rating.driverOfTheWeek.lastName}`
      : null,
    notes: m.notes.map((n) => ({ id: n.id, body: n.body, lap: n.lap, sessionType: n.session?.type ?? null })),
  }));
}

/* ───────────── Photos and team colours we know ───────────── */

export type PeopleLookup = {
  headshots: Record<string, string>;
  teamColors: Record<string, string>;
};

/** Headshots (OpenF1) and team colours for the Jolpica ids that are in our DB. */
export async function getPeopleLookup(driverIds: string[], teamIds: string[]): Promise<PeopleLookup> {
  const [drivers, teams] = await Promise.all([
    db.driver.findMany({ where: { id: { in: driverIds }, headshotUrl: { not: null } }, select: { id: true, headshotUrl: true } }),
    db.team.findMany({ where: { id: { in: teamIds }, colorHex: { not: null } }, select: { id: true, colorHex: true } }),
  ]);
  return {
    headshots: Object.fromEntries(drivers.map((d) => [d.id, d.headshotUrl!])),
    teamColors: Object.fromEntries(teams.map((t) => [t.id, `#${t.colorHex!.replace(/^#/, "")}`])),
  };
}

/** Session ids of the latest race week at this circuit that has results (for the heat map). */
export async function getHeatmapSessionIds(circuitId: string): Promise<string[]> {
  const meeting = await db.meeting.findFirst({
    where: { circuitId, sessions: { some: { results: { some: {} } } } },
    orderBy: [{ seasonYear: "desc" }, { round: "desc" }],
    select: { sessions: { select: { id: true } } },
  });
  return meeting?.sessions.map((s) => s.id) ?? [];
}
