import { db } from "@/lib/db";
import { sessionCarNumbers } from "@/server/ingest/car-numbers";
import { openf1 } from "@/server/ingest/openf1";
import { toClips, UNKNOWN_COLOR, type RadioCar, type RadioClip } from "./lib/radio";

export type SessionRadio =
  | { ok: true; clips: RadioClip[] }
  | { ok: false; reason: "no-session" | "no-openf1" };

/**
 * A session's team radio clips with driver, code and team colour. One cached
 * OpenF1 request (`team_radio`, a few KB); car numbers come from the meeting's
 * `drivers` response, already in ApiCache.
 */
export async function getSessionRadio(sessionId: string): Promise<SessionRadio> {
  const session = await db.session.findUnique({
    where: { id: sessionId },
    select: {
      openf1SessionKey: true,
      meeting: { select: { openf1MeetingKey: true } },
      results: {
        select: {
          driver: { select: { id: true, code: true, firstName: true, lastName: true, permanentNo: true } },
          team: { select: { colorHex: true } },
        },
      },
    },
  });
  if (!session) return { ok: false, reason: "no-session" };
  const sessionKey = session.openf1SessionKey;
  if (!sessionKey) return { ok: false, reason: "no-openf1" };

  const numbers = await sessionCarNumbers(
    session.meeting.openf1MeetingKey,
    sessionKey,
    session.results.map((r) => r.driver),
  );
  const cars: RadioCar[] = [];
  for (const r of session.results) {
    const no = numbers.get(r.driver.id);
    if (no == null) continue;
    cars.push({
      number: no,
      driverId: r.driver.id,
      code: r.driver.code ?? r.driver.lastName.slice(0, 3).toUpperCase(),
      name: `${r.driver.firstName} ${r.driver.lastName}`,
      color: r.team.colorHex ? `#${r.team.colorHex}` : UNKNOWN_COLOR,
    });
  }

  const rows = await openf1.teamRadio(sessionKey);
  return { ok: true, clips: toClips(rows, cars) };
}
