import { db } from "@/lib/db";
import type { DiaryDriver, DiaryNote } from "./lib/types";

const dateFmt = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
});

/**
 * Drivers that took part in the weekend (from any session result), with their
 * team colour from that weekend. Falls back to every known driver when the
 * weekend has no results yet.
 */
export async function getWeekendDrivers(meetingId: string): Promise<DiaryDriver[]> {
  const results = await db.sessionResult.findMany({
    where: { session: { meetingId } },
    select: {
      driver: { select: { id: true, code: true, firstName: true, lastName: true } },
      team: { select: { name: true, colorHex: true } },
      session: { select: { type: true } },
    },
  });

  const byId = new Map<string, DiaryDriver>();
  for (const r of results) {
    // Prefer the race entry's team if a driver appears several times.
    if (byId.has(r.driver.id) && r.session.type !== "RACE") continue;
    byId.set(r.driver.id, { ...r.driver, teamName: r.team.name, teamColorHex: r.team.colorHex });
  }

  let drivers = [...byId.values()];
  if (drivers.length === 0) {
    const all = await db.driver.findMany({
      select: { id: true, code: true, firstName: true, lastName: true },
    });
    drivers = all.map((d) => ({ ...d, teamName: null, teamColorHex: null }));
  }
  return drivers.sort((a, b) => a.lastName.localeCompare(b.lastName, "tr"));
}

export async function getNotes(where: { meetingId: string; sessionId: string | null }) {
  const notes = await db.note.findMany({
    where: { meetingId: where.meetingId, sessionId: where.sessionId },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      body: true,
      createdAt: true,
      updatedAt: true,
      lap: true,
      radioUrl: true,
      radioAt: true,
      radioDriverId: true,
      drivers: { select: { driverId: true } },
    },
  });
  return notes.map<DiaryNote>((n) => ({
    id: n.id,
    body: n.body,
    createdLabel: dateFmt.format(n.createdAt),
    // Ignore the few ms between create and the @updatedAt stamp.
    updatedLabel:
      n.updatedAt.getTime() - n.createdAt.getTime() > 60_000 ? dateFmt.format(n.updatedAt) : null,
    driverIds: n.drivers.map((d) => d.driverId),
    lap: n.lap,
    radio:
      n.radioUrl && n.radioAt
        ? { url: n.radioUrl, at: n.radioAt.toISOString(), driverId: n.radioDriverId }
        : null,
  }));
}

export async function getSessionContext(sessionId: string) {
  return db.session.findUnique({
    where: { id: sessionId },
    select: {
      id: true,
      type: true,
      meetingId: true,
      openf1SessionKey: true,
      results: {
        orderBy: [{ position: { sort: "asc", nulls: "last" } }],
        select: { driverId: true },
      },
    },
  });
}

export async function getRating(meetingId: string) {
  return db.raceRating.findUnique({
    where: { meetingId },
    select: { score: true, driverOfTheWeekId: true },
  });
}

export async function meetingExists(meetingId: string) {
  return (await db.meeting.count({ where: { id: meetingId } })) > 0;
}
