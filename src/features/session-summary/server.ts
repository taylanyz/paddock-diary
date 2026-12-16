import { db } from "@/lib/db";
import { openf1 } from "@/server/ingest/openf1";
import { sessionKind } from "@/server/queries/format";
import { buildSessionSummary, type RaceControlMessage, type SessionSummary } from "./lib/summary";

/**
 * Summary draft for one session: results from the DB plus OpenF1 race_control
 * (one cached request per session). If OpenF1 is unreachable the draft is
 * still built, without the red flag / safety car line.
 */
export async function getSessionSummary(sessionId: string): Promise<SessionSummary | null> {
  const session = await db.session.findUnique({
    where: { id: sessionId },
    select: {
      type: true,
      openf1SessionKey: true,
      results: {
        select: {
          position: true,
          grid: true,
          status: true,
          laps: true,
          bestLapMs: true,
          q1Ms: true,
          q2Ms: true,
          q3Ms: true,
          driver: { select: { id: true, lastName: true } },
          team: { select: { name: true } },
        },
      },
    },
  });
  if (!session || session.results.length === 0) return null;

  let messages: RaceControlMessage[] | null = null;
  if (session.openf1SessionKey) {
    try {
      messages = await openf1.raceControl(session.openf1SessionKey);
    } catch (err) {
      console.error("session summary: race control", err);
    }
  }

  return buildSessionSummary(
    sessionKind(session.type),
    session.results.map((r) => ({
      driverId: r.driver.id,
      name: r.driver.lastName,
      team: r.team.name,
      position: r.position,
      grid: r.grid,
      status: r.status,
      laps: r.laps,
      bestLapMs: r.bestLapMs,
      q1Ms: r.q1Ms,
      q2Ms: r.q2Ms,
      q3Ms: r.q3Ms,
    })),
    messages,
  );
}
