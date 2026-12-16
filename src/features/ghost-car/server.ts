import { db } from "@/lib/db";
import { sessionCarNumbers } from "@/server/ingest/car-numbers";
import { openf1 } from "@/server/ingest/openf1";
import { timedLaps, type LapInfo } from "@/features/telemetry/lib/trace";
import { cleanSamples, type GhostSample } from "./lib/ghost";

/**
 * Ghost car data: the location samples of one driver's lap. Lap list and
 * fastest lap follow `getLapTelemetry` (telemetry/server.ts). Everything goes
 * through the ingest layer, and the single-lap location window is cached in
 * ApiCache, so each lap is fetched from OpenF1 once.
 */

export type GhostError = "no-session" | "no-openf1" | "no-driver" | "no-laps" | "no-lap" | "no-data";

export type GhostLapResult =
  | { ok: true; laps: LapInfo[]; fastest: number | null; lap: LapInfo; samples: GhostSample[] }
  | { ok: false; error: GhostError; laps?: LapInfo[] };

/** Below this many samples a lap cannot be drawn (a full lap has ~300–400). */
const MIN_SAMPLES = 20;
const MARGIN_MS = 1_000;

export async function getGhostLap(sessionId: string, driverId: string, lap?: number | null): Promise<GhostLapResult> {
  const session = await db.session.findUnique({
    where: { id: sessionId },
    select: { openf1SessionKey: true, meeting: { select: { openf1MeetingKey: true } } },
  });
  if (!session) return { ok: false, error: "no-session" };
  const sessionKey = session.openf1SessionKey;
  if (!sessionKey) return { ok: false, error: "no-openf1" };

  const driver = await db.driver.findUnique({ where: { id: driverId }, select: { id: true, code: true, permanentNo: true } });
  if (!driver) return { ok: false, error: "no-driver" };
  const number = (await sessionCarNumbers(session.meeting.openf1MeetingKey, sessionKey, [driver])).get(driver.id);
  if (number == null) return { ok: false, error: "no-driver" };

  const rows = (await openf1.laps(sessionKey)).filter((r) => r.driver_number === number);
  const { laps, fastest } = timedLaps(rows);
  const chosen = lap ?? fastest;
  const row = rows.find((r) => r.lap_number === chosen);
  const info = laps.find((l) => l.lap === chosen);
  if (!row?.date_start || !info) return { ok: false, error: laps.length && lap != null ? "no-lap" : "no-laps", laps };

  // One-second margin on both sides, as for telemetry: lap start times are approximate.
  const start = Date.parse(row.date_start);
  const from = new Date(start - MARGIN_MS).toISOString();
  const to = new Date(start + info.ms + MARGIN_MS).toISOString();
  const raw = await openf1.lapLocation(sessionKey, number, from, to);
  const samples = cleanSamples(raw, row.date_start, info.ms, MARGIN_MS);
  if (samples.length < MIN_SAMPLES) return { ok: false, error: "no-data", laps };

  return { ok: true, laps, fastest, lap: info, samples };
}
