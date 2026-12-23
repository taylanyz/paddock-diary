/**
 * Build `Circuit.trackOutline` from OpenF1 location data.
 *
 * 1. Find an OpenF1 session for the circuit (Qualifying, else Race) in `year`.
 * 2. Take the fastest clean lap of that session.
 * 3. Fetch that driver's `location` samples only for that lap's time window.
 * 4. Clean, simplify (Douglas–Peucker), add corners, write to the DB.
 */
import { db } from "@/lib/db";
import { fetchJson } from "@/server/ingest/http";
import { fetchCornerInfo, ROTATION_OVERRIDES } from "./corners";
import {
  cleanSamples,
  pickCleanLap,
  samplesInLap,
  simplify,
  type LapRow,
  type LocationSample,
} from "./geometry";
import type { TrackOutline } from "./types";

interface OpenF1Session {
  session_key: number;
  session_name: string;
  meeting_key: number;
  circuit_key: number;
  circuit_short_name: string;
  year: number;
  date_start: string;
}

// OpenF1 x/y are ~1/10 m; 5 units ≈ 0.5 m keeps the shape and drops ~90% of points.
const SIMPLIFY_TOLERANCE = 5;
const PREFERRED_SESSIONS = ["Qualifying", "Race", "Sprint Qualifying", "Sprint", "Practice 3", "Practice 2", "Practice 1"];

export interface BuildOptions {
  circuitId: string;
  year: number;
  /** Skip lookup and use this OpenF1 session directly. */
  sessionKey?: number;
  log?: (msg: string) => void;
}

async function findSession(circuitId: string, year: number, log: (m: string) => void): Promise<OpenF1Session> {
  const circuit = await db.circuit.findUnique({
    where: { id: circuitId },
    include: { meetings: { where: { seasonYear: year } } },
  });
  if (!circuit) throw new Error(`Circuit "${circuitId}" not found in DB. Run the season import first.`);

  const meetingKey = circuit.meetings.find((m) => m.openf1MeetingKey != null)?.openf1MeetingKey;
  let sessions: OpenF1Session[] = [];
  if (meetingKey != null) {
    sessions = await fetchJson<OpenF1Session[]>("OPENF1", `/sessions?meeting_key=${meetingKey}`);
  } else if (circuit.openf1CircuitKey != null) {
    sessions = await fetchJson<OpenF1Session[]>(
      "OPENF1",
      `/sessions?year=${year}&circuit_key=${circuit.openf1CircuitKey}`,
    );
  } else {
    throw new Error(
      `Circuit "${circuitId}" has no OpenF1 meeting/circuit key yet. Pass --session-key, or run the import first.`,
    );
  }
  for (const name of PREFERRED_SESSIONS) {
    const s = sessions.find((x) => x.session_name === name);
    if (s) {
      log(`Using ${s.session_name} (session_key ${s.session_key}, ${s.circuit_short_name} ${s.year})`);
      return s;
    }
  }
  throw new Error(`No OpenF1 session found for "${circuitId}" in ${year}.`);
}

export async function buildOutline(opts: BuildOptions): Promise<TrackOutline> {
  const log = opts.log ?? (() => {});
  const session = opts.sessionKey
    ? (await fetchJson<OpenF1Session[]>("OPENF1", `/sessions?session_key=${opts.sessionKey}`))[0]
    : await findSession(opts.circuitId, opts.year, log);
  if (!session) throw new Error(`OpenF1 session ${opts.sessionKey} not found.`);

  const laps = await fetchJson<LapRow[]>("OPENF1", `/laps?session_key=${session.session_key}`);
  const lap = pickCleanLap(laps);
  if (!lap) throw new Error(`No clean timed lap in session ${session.session_key}.`);
  log(`Lap ${lap.lap_number} of car #${lap.driver_number} (${lap.lap_duration}s)`);

  // Fetch only this lap's window (+1 s margin each side) to keep data small.
  const t0 = new Date(Date.parse(lap.date_start!) - 1000).toISOString();
  const t1 = new Date(Date.parse(lap.date_start!) + (lap.lap_duration! + 1) * 1000).toISOString();
  const samples = await fetchJson<LocationSample[]>(
    "OPENF1",
    `/location?session_key=${session.session_key}&driver_number=${lap.driver_number}&date>=${t0}&date<=${t1}`,
  );
  const raw = cleanSamples(samplesInLap(samples, lap.date_start!, lap.lap_duration!));
  if (raw.length < 50) throw new Error(`Only ${raw.length} location points for that lap; not enough to draw.`);
  const points = simplify(raw, SIMPLIFY_TOLERANCE);
  log(`${raw.length} raw points → ${points.length} after simplification`);

  const info = await fetchCornerInfo(session.circuit_key, session.year);
  const rotation = ROTATION_OVERRIDES[opts.circuitId] ?? info?.rotation ?? 0;
  log(info ? `${info.corners.length} corners, rotation ${rotation}°` : "Corner info unavailable; drawing without corner numbers");

  const outline: TrackOutline = {
    version: 1,
    points,
    rotation,
    corners: info?.corners ?? [],
    source: {
      sessionKey: session.session_key,
      driverNumber: lap.driver_number,
      lapNumber: lap.lap_number,
      rawPointCount: raw.length,
      cornersFrom: info ? "multiviewer" : null,
      builtAt: new Date().toISOString(),
    },
  };

  await db.circuit.update({
    where: { id: opts.circuitId },
    data: { trackOutline: outline as unknown as object },
  });
  return outline;
}
