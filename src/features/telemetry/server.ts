import { db } from "@/lib/db";
import { sessionCarNumbers } from "@/server/ingest/car-numbers";
import { openf1 } from "@/server/ingest/openf1";
import { buildLapTrace, timedLaps, type LapInfo, type LapTrace } from "./lib/trace";

/**
 * Telemetry loading. Everything goes through the ingest layer's `fetchJson`,
 * so each OpenF1 URL is fetched once and then served from ApiCache. car_data is
 * requested per lap and only when the user opens that lap (CLAUDE.md §3).
 */

export type TelemetryError = "no-session" | "no-openf1" | "no-driver" | "no-laps" | "no-lap" | "no-data";

export type LapTelemetryResult =
  | { ok: true; driverId: string; laps: LapInfo[]; fastest: number | null; trace: LapTrace }
  | { ok: false; error: TelemetryError; laps?: LapInfo[] };

export async function getLapTelemetry(
  sessionId: string,
  driverId: string,
  lap?: number | null,
): Promise<LapTelemetryResult> {
  const session = await db.session.findUnique({
    where: { id: sessionId },
    select: {
      openf1SessionKey: true,
      meeting: { select: { openf1MeetingKey: true, circuit: { select: { lengthKm: true } } } },
    },
  });
  if (!session) return { ok: false, error: "no-session" };
  const sessionKey = session.openf1SessionKey;
  if (!sessionKey) return { ok: false, error: "no-openf1" };

  const driver = await db.driver.findUnique({ where: { id: driverId }, select: { id: true, code: true, permanentNo: true } });
  if (!driver) return { ok: false, error: "no-driver" };
  const numbers = await sessionCarNumbers(session.meeting.openf1MeetingKey, sessionKey, [driver]);
  const number = numbers.get(driver.id);
  if (number == null) return { ok: false, error: "no-driver" };

  const rows = (await openf1.laps(sessionKey)).filter((r) => r.driver_number === number);
  const { laps, fastest } = timedLaps(rows);
  const chosen = lap ?? fastest;
  const row = rows.find((r) => r.lap_number === chosen);
  const info = laps.find((l) => l.lap === chosen);
  if (!row?.date_start || !info) return { ok: false, error: laps.length && lap != null ? "no-lap" : "no-laps", laps };

  // A one-second margin on both sides: lap start times are approximate.
  const start = Date.parse(row.date_start);
  const from = new Date(start - 1_000).toISOString();
  const to = new Date(start + info.ms + 1_000).toISOString();
  const samples = await openf1.carData(sessionKey, number, from, to);

  const lengthKm = session.meeting.circuit.lengthKm;
  const trace = buildLapTrace(samples, { lap: info.lap, ms: info.ms, start: row.date_start }, lengthKm ? lengthKm * 1000 : null);
  if (!trace) return { ok: false, error: "no-data", laps };

  return { ok: true, driverId, laps, fastest, trace };
}
