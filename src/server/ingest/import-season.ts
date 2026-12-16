import type { SessionType } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { CIRCUIT_LENGTHS_KM } from "./data/circuit-lengths";
import type { FetchOptions } from "./http";
import { jolpica, type JDriver, type JRace } from "./jolpica";
import { openf1, type ODriver, type OMeeting, type OSessionResult } from "./openf1";
import { jolpicaDateTime, lapTimeToMs, secondsToMs, toFloat, toInt } from "./time";

export type ImportOptions = FetchOptions & {
  /** Skip the OpenF1 part (keys, practice results, colours, headshots). */
  skipOpenF1?: boolean;
  log?: (msg: string) => void;
};

export type ImportSummary = {
  meetings: number;
  sessions: number;
  results: number;
  openf1Meetings: number;
  warnings: string[];
};

/** Jolpica schedule key → our session type. */
const SCHEDULE_KEYS: [keyof JRace, SessionType][] = [
  ["FirstPractice", "FP1"],
  ["SecondPractice", "FP2"],
  ["ThirdPractice", "FP3"],
  ["SprintQualifying", "SPRINT_QUALIFYING"],
  ["SprintShootout", "SPRINT_QUALIFYING"],
  ["Sprint", "SPRINT"],
  ["Qualifying", "QUALIFYING"],
];

/** OpenF1 session_name → our session type. */
const OPENF1_SESSION_NAMES: Record<string, SessionType> = {
  "Practice 1": "FP1",
  "Practice 2": "FP2",
  "Practice 3": "FP3",
  "Sprint Qualifying": "SPRINT_QUALIFYING",
  "Sprint Shootout": "SPRINT_QUALIFYING",
  Sprint: "SPRINT",
  Qualifying: "QUALIFYING",
  Race: "RACE",
};

const DAY = 86_400_000;

/**
 * Import one season into the database. Safe to run repeatedly: everything is an
 * upsert, and API responses come from ApiCache after the first run.
 *
 * Source of truth: Jolpica for calendar, drivers, teams, qualifying, sprint and race
 * results. OpenF1 adds its meeting/session keys, practice and sprint-qualifying
 * classifications, team colours and driver headshots.
 */
export async function importSeason(year: number, opts: ImportOptions = {}): Promise<ImportSummary> {
  const log = opts.log ?? (() => {});
  const fetchOpts: FetchOptions = { refresh: opts.refresh };
  const summary: ImportSummary = { meetings: 0, sessions: 0, results: 0, openf1Meetings: 0, warnings: [] };
  const warn = (msg: string) => {
    summary.warnings.push(msg);
    log(`  ! ${msg}`);
  };

  // ───────────── Jolpica ─────────────
  log(`Jolpica: ${year} takvimi, pilotlar, takımlar ve sonuçlar…`);
  const schedule = await jolpica.schedule(year, fetchOpts);
  if (schedule.length === 0) throw new Error(`Jolpica returned no races for ${year}`);
  const drivers = await jolpica.drivers(year, fetchOpts);
  const constructors = await jolpica.constructors(year, fetchOpts);
  const raceResults = await jolpica.raceResults(year, fetchOpts);
  const qualifying = await jolpica.qualifying(year, fetchOpts);
  const sprints = await jolpica.sprint(year, fetchOpts);

  await db.season.upsert({ where: { year }, create: { year }, update: {} });

  for (const c of constructors) {
    await db.team.upsert({
      where: { id: c.constructorId },
      create: { id: c.constructorId, name: c.name },
      update: { name: c.name },
    });
  }
  for (const d of drivers) await upsertJolpicaDriver(d);

  const meetingIdByRound = new Map<number, string>();
  for (const race of schedule) {
    const loc = race.Circuit.Location;
    await db.circuit.upsert({
      where: { id: race.Circuit.circuitId },
      create: {
        id: race.Circuit.circuitId,
        name: race.Circuit.circuitName,
        locality: loc?.locality,
        country: loc?.country,
        lat: toFloat(loc?.lat),
        lng: toFloat(loc?.long),
      },
      update: {
        name: race.Circuit.circuitName,
        locality: loc?.locality,
        country: loc?.country,
        lat: toFloat(loc?.lat),
        lng: toFloat(loc?.long),
      },
    });

    const round = Number(race.round);
    const raceStart = jolpicaDateTime(race.date, race.time);
    const firstSession = SCHEDULE_KEYS.map(([k]) => race[k] as { date: string } | undefined)
      .filter((s): s is { date: string } => !!s?.date)
      .map((s) => s.date)
      .sort()[0];
    const meetingData = {
      name: race.raceName,
      circuitId: race.Circuit.circuitId,
      startDate: jolpicaDateTime(firstSession ?? race.date)!,
      isSprintWeekend: !!race.Sprint,
    };
    const meeting = await db.meeting.upsert({
      where: { seasonYear_round: { seasonYear: year, round } },
      create: { seasonYear: year, round, ...meetingData },
      update: meetingData,
    });
    meetingIdByRound.set(round, meeting.id);
    summary.meetings++;

    const sessions: [SessionType, Date | null][] = [["RACE", raceStart]];
    for (const [key, type] of SCHEDULE_KEYS) {
      const s = race[key] as { date: string; time?: string } | undefined;
      if (s?.date) sessions.push([type, jolpicaDateTime(s.date, s.time)]);
    }
    for (const [type, startsAt] of sessions) {
      await upsertSession(meeting.id, type, { startsAt });
      summary.sessions++;
    }
  }

  // First championship race per circuit (one cached request per circuit; history never changes).
  // Length comes from a hand-kept table: neither Jolpica nor OpenF1 publishes it.
  for (const circuitId of new Set(schedule.map((r) => r.Circuit.circuitId))) {
    const firstGpYear = await jolpica.firstRaceYear(circuitId, { refresh: false });
    const lengthKm = CIRCUIT_LENGTHS_KM[circuitId];
    if (!lengthKm) warn(`${circuitId}: pist uzunluğu tabloda yok (data/circuit-lengths.ts)`);
    await db.circuit.update({
      where: { id: circuitId },
      data: { ...(firstGpYear ? { firstGpYear } : {}), ...(lengthKm ? { lengthKm } : {}) },
    });
  }

  // Results
  for (const race of raceResults) {
    const meetingId = meetingIdByRound.get(Number(race.round));
    if (!meetingId) continue;
    const session = await upsertSession(meetingId, "RACE", {});
    summary.results += await replaceResults(
      session.id,
      (race.Results ?? []).map((r) => ({
        driver: r.Driver,
        teamId: r.Constructor.constructorId,
        position: classifiedPosition(r.positionText, r.position),
        grid: toInt(r.grid),
        status: r.status ?? null,
        points: toFloat(r.points),
        laps: toInt(r.laps),
        timeText: r.Time?.time ?? null,
        bestLapMs: lapTimeToMs(r.FastestLap?.Time?.time),
      })),
    );
  }
  for (const race of sprints) {
    const meetingId = meetingIdByRound.get(Number(race.round));
    if (!meetingId) continue;
    const session = await upsertSession(meetingId, "SPRINT", {});
    summary.results += await replaceResults(
      session.id,
      (race.SprintResults ?? []).map((r) => ({
        driver: r.Driver,
        teamId: r.Constructor.constructorId,
        position: classifiedPosition(r.positionText, r.position),
        grid: toInt(r.grid),
        status: r.status ?? null,
        points: toFloat(r.points),
        laps: toInt(r.laps),
        timeText: r.Time?.time ?? null,
        bestLapMs: lapTimeToMs(r.FastestLap?.Time?.time),
      })),
    );
  }
  for (const race of qualifying) {
    const meetingId = meetingIdByRound.get(Number(race.round));
    if (!meetingId) continue;
    const session = await upsertSession(meetingId, "QUALIFYING", {});
    summary.results += await replaceResults(
      session.id,
      (race.QualifyingResults ?? []).map((r) => {
        const q = [lapTimeToMs(r.Q1), lapTimeToMs(r.Q2), lapTimeToMs(r.Q3)];
        const best = q.filter((x): x is number => x !== null);
        return {
          driver: r.Driver,
          teamId: r.Constructor.constructorId,
          position: toInt(r.position),
          q1Ms: q[0],
          q2Ms: q[1],
          q3Ms: q[2],
          bestLapMs: best.length ? Math.min(...best) : null,
        };
      }),
    );
  }

  // ───────────── OpenF1 ─────────────
  if (!opts.skipOpenF1) {
    log(`OpenF1: ${year} yarış haftaları, seanslar, antrenman sonuçları, renkler ve fotoğraflar…`);
    const jolpicaRaces = { schedule, raceResults, qualifying, sprints };
    summary.openf1Meetings = await importOpenF1(year, meetingIdByRound, jolpicaRaces, fetchOpts, log, warn, summary);
  }

  return summary;
}

// ───────────── OpenF1 part ─────────────

async function importOpenF1(
  year: number,
  meetingIdByRound: Map<number, string>,
  j: { schedule: JRace[]; raceResults: JRace[]; qualifying: JRace[]; sprints: JRace[] },
  fetchOpts: FetchOptions,
  log: (msg: string) => void,
  warn: (msg: string) => void,
  summary: ImportSummary,
): Promise<number> {
  const meetings = (await openf1.meetings(year, fetchOpts)).filter(
    (m) => !m.is_cancelled && !/test/i.test(m.meeting_name),
  );
  const sessions = await openf1.sessions(year, fetchOpts);
  const now = Date.now();
  let matched = 0;

  // Who drove which car number for which team, per round (Jolpica is the reference).
  const carsByRound = new Map<number, Map<number, { driverId: string; teamId: string }>>();
  for (const race of [...j.raceResults, ...j.qualifying, ...j.sprints]) {
    const round = Number(race.round);
    const cars = carsByRound.get(round) ?? new Map();
    for (const r of [...(race.Results ?? []), ...(race.QualifyingResults ?? []), ...(race.SprintResults ?? [])]) {
      const no = toInt(r.number);
      if (no !== null) cars.set(no, { driverId: r.Driver.driverId, teamId: r.Constructor.constructorId });
    }
    carsByRound.set(round, cars);
  }
  const driverIdByCode = new Map(
    (await db.driver.findMany({ where: { code: { not: null } }, select: { id: true, code: true } })).map((d) => [
      d.code!,
      d.id,
    ]),
  );
  const lastTeamByDriver = new Map<string, string>();

  for (const race of j.schedule) {
    const round = Number(race.round);
    const meetingId = meetingIdByRound.get(round)!;
    const om = findOpenF1Meeting(meetings, race.date);
    if (!om) {
      warn(`${race.raceName}: OpenF1'de eşleşen yarış haftası bulunamadı`);
      continue;
    }
    matched++;

    await db.meeting.update({
      where: { id: meetingId },
      data: {
        openf1MeetingKey: om.meeting_key,
        endDate: om.date_end ? new Date(om.date_end) : undefined,
      },
    });
    await db.circuit.updateMany({
      where: { id: race.Circuit.circuitId, openf1CircuitKey: null },
      data: { openf1CircuitKey: om.circuit_key },
    });

    const ownSessions = sessions.filter((s) => s.meeting_key === om.meeting_key && !s.is_cancelled);
    const sessionIdByKey = new Map<number, { id: string; type: SessionType }>();
    for (const os of ownSessions) {
      const type = OPENF1_SESSION_NAMES[os.session_name];
      if (!type) continue;
      const s = await upsertSession(meetingId, type, {
        openf1SessionKey: os.session_key,
        startsAtIfMissing: new Date(os.date_start),
      });
      sessionIdByKey.set(os.session_key, { id: s.id, type });
    }

    // Nothing to classify before the weekend starts.
    if (new Date(om.date_start).getTime() > now) continue;

    log(`  ${race.raceName} (tur ${round})`);
    const oDrivers = await openf1.drivers(om.meeting_key, fetchOpts);
    const oResults = await openf1.sessionResults(om.meeting_key, fetchOpts);

    // Map OpenF1 car number → our driver and team for this meeting.
    const cars = carsByRound.get(round) ?? new Map<number, { driverId: string; teamId: string }>();
    const latestByNumber = new Map<number, ODriver>();
    for (const d of oDrivers) latestByNumber.set(d.driver_number, d); // later sessions win
    const teamIdByOpenF1Name = new Map<string, string>();
    for (const [no, od] of latestByNumber) {
      const car = cars.get(no);
      if (car && od.team_name) teamIdByOpenF1Name.set(od.team_name, car.teamId);
    }

    const resolved = new Map<number, { driverId: string; teamId: string | undefined }>();
    for (const [no, od] of latestByNumber) {
      let driverId = cars.get(no)?.driverId ?? (od.name_acronym ? driverIdByCode.get(od.name_acronym) : undefined);
      if (!driverId) driverId = await upsertOpenF1OnlyDriver(od); // e.g. FP1 rookie
      if (!driverId) {
        warn(`${race.raceName}: #${no} pilotu eşlenemedi`);
        continue;
      }
      const teamId =
        cars.get(no)?.teamId ?? (od.team_name ? teamIdByOpenF1Name.get(od.team_name) : undefined) ?? lastTeamByDriver.get(driverId);
      if (teamId) lastTeamByDriver.set(driverId, teamId);
      resolved.set(no, { driverId, teamId });

      if (od.headshot_url) {
        await db.driver.update({ where: { id: driverId }, data: { headshotUrl: od.headshot_url } });
      }
      if (teamId && od.team_colour && /^[0-9a-f]{6}$/i.test(od.team_colour)) {
        await db.team.update({ where: { id: teamId }, data: { colorHex: od.team_colour.toUpperCase() } });
      }
    }

    // Practice and sprint qualifying come from OpenF1 only.
    for (const [sessionKey, { id: sessionId, type }] of sessionIdByKey) {
      if (type !== "FP1" && type !== "FP2" && type !== "FP3" && type !== "SPRINT_QUALIFYING") continue;
      const rows = oResults.filter((r) => r.session_key === sessionKey);
      if (rows.length === 0) continue;
      const mapped: ResultRow[] = [];
      for (const r of rows) {
        const who = resolved.get(r.driver_number);
        if (!who?.teamId) {
          warn(`${race.raceName} ${type}: #${r.driver_number} için pilot/takım bulunamadı, atlandı`);
          continue;
        }
        mapped.push(openF1Row(r, type, who.driverId, who.teamId));
      }
      summary.results += await replaceResults(sessionId, mapped);
    }
  }
  return matched;
}

function findOpenF1Meeting(meetings: OMeeting[], raceDate: string): OMeeting | undefined {
  const t = new Date(`${raceDate}T12:00:00Z`).getTime();
  return meetings.find((m) => {
    const start = new Date(m.date_start).getTime() - DAY;
    const end = (m.date_end ? new Date(m.date_end).getTime() : new Date(m.date_start).getTime() + 3 * DAY) + DAY;
    return t >= start && t <= end;
  });
}

function openF1Row(r: OSessionResult, type: SessionType, driverId: string, teamId: string): ResultRow {
  const status = r.dsq ? "DSQ" : r.dns ? "DNS" : r.dnf ? "DNF" : null;
  if (type === "SPRINT_QUALIFYING") {
    const d = Array.isArray(r.duration) ? r.duration : [r.duration];
    const q = [secondsToMs(d[0]), secondsToMs(d[1]), secondsToMs(d[2])];
    const best = q.filter((x): x is number => x !== null);
    return {
      driverId,
      teamId,
      position: r.position,
      status,
      q1Ms: q[0],
      q2Ms: q[1],
      q3Ms: q[2],
      bestLapMs: best.length ? Math.min(...best) : null,
    };
  }
  const gap = Array.isArray(r.gap_to_leader) ? null : r.gap_to_leader;
  return {
    driverId,
    teamId,
    position: r.position,
    status,
    laps: r.number_of_laps ?? null,
    bestLapMs: Array.isArray(r.duration) ? null : secondsToMs(r.duration),
    timeText: typeof gap === "number" ? (gap === 0 ? null : `+${gap.toFixed(3)}`) : (gap ?? null),
  };
}

// ───────────── DB helpers ─────────────

type ResultRow = {
  driver?: JDriver;
  driverId?: string;
  teamId: string;
  position?: number | null;
  grid?: number | null;
  status?: string | null;
  points?: number | null;
  laps?: number | null;
  timeText?: string | null;
  bestLapMs?: number | null;
  q1Ms?: number | null;
  q2Ms?: number | null;
  q3Ms?: number | null;
};

/** Upsert every row of a session's classification and drop rows that are no longer in it. */
async function replaceResults(sessionId: string, rows: ResultRow[]): Promise<number> {
  const seen: string[] = [];
  for (const { driver, driverId: givenId, ...row } of rows) {
    const driverId = driver ? await upsertJolpicaDriver(driver) : givenId!;
    await db.team.upsert({ where: { id: row.teamId }, create: { id: row.teamId, name: row.teamId }, update: {} });
    const data = {
      teamId: row.teamId,
      position: row.position ?? null,
      grid: row.grid ?? null,
      status: row.status ?? null,
      points: row.points ?? null,
      laps: row.laps ?? null,
      timeText: row.timeText ?? null,
      bestLapMs: row.bestLapMs ?? null,
      q1Ms: row.q1Ms ?? null,
      q2Ms: row.q2Ms ?? null,
      q3Ms: row.q3Ms ?? null,
    };
    await db.sessionResult.upsert({
      where: { sessionId_driverId: { sessionId, driverId } },
      create: { sessionId, driverId, ...data },
      update: data,
    });
    seen.push(driverId);
  }
  await db.sessionResult.deleteMany({ where: { sessionId, driverId: { notIn: seen } } });
  return seen.length;
}

async function upsertSession(
  meetingId: string,
  type: SessionType,
  opts: { startsAt?: Date | null; startsAtIfMissing?: Date; openf1SessionKey?: number },
) {
  const existing = await db.session.findUnique({ where: { meetingId_type: { meetingId, type } } });
  const startsAt = opts.startsAt ?? existing?.startsAt ?? opts.startsAtIfMissing ?? null;
  const openf1SessionKey = opts.openf1SessionKey ?? existing?.openf1SessionKey ?? null;
  return db.session.upsert({
    where: { meetingId_type: { meetingId, type } },
    create: { meetingId, type, startsAt, openf1SessionKey },
    update: { startsAt, openf1SessionKey },
  });
}

async function upsertJolpicaDriver(d: JDriver): Promise<string> {
  const data = {
    code: d.code ?? null,
    permanentNo: toInt(d.permanentNumber),
    firstName: d.givenName,
    lastName: d.familyName,
    nationality: d.nationality ?? null,
  };
  await db.driver.upsert({ where: { id: d.driverId }, create: { id: d.driverId, ...data }, update: data });
  return d.driverId;
}

/** A driver who only appears in OpenF1 (FP1 rookies). Reuses an existing driver with the same name. */
async function upsertOpenF1OnlyDriver(od: ODriver): Promise<string | undefined> {
  const firstName = titleCase(od.first_name);
  const lastName = titleCase(od.last_name);
  if (!firstName || !lastName) return undefined;
  const existing = await db.driver.findFirst({
    where: { firstName: { equals: firstName, mode: "insensitive" }, lastName: { equals: lastName, mode: "insensitive" } },
  });
  if (existing) return existing.id;
  const id = slug(`${firstName}_${lastName}`);
  await db.driver.upsert({
    where: { id },
    create: { id, firstName, lastName, code: od.name_acronym ?? null },
    update: {},
  });
  return id;
}

function classifiedPosition(positionText?: string, position?: string): number | null {
  // Jolpica uses positionText "R", "D", "W", "N", "E", "F" for unclassified finishers.
  if (positionText && !/^\d+$/.test(positionText)) return null;
  return toInt(position);
}

const titleCase = (s?: string) =>
  s ? s.toLowerCase().replace(/(^|[\s-])\p{L}/gu, (m) => m.toUpperCase()) : undefined;

const slug = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_");
