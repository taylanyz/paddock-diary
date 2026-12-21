"use server";

import { refresh } from "next/cache";
import { db } from "@/lib/db";
import { DiaryInputError } from "./lib/errors";
import { searchColumns } from "@/features/search/lib/text";
import { normalizeIncomingBody, noteText } from "./lib/note-body";
import { parseId, parseIdList, parseLap, parseOptionalId, parseRadio, parseScore, type RadioInput } from "./lib/validation";

// The app is personal and runs locally (CLAUDE.md §0), so there is no auth yet.
// Every action still validates its input, because server actions are plain POST endpoints.

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string };

function fail(e: unknown): ActionResult {
  if (e instanceof DiaryInputError) return { ok: false, error: e.message };
  console.error("[diary]", e);
  return { ok: false, error: "Kaydedilemedi, tekrar dene." };
}

async function existingDriverIds(ids: string[]): Promise<string[]> {
  if (ids.length === 0) return [];
  const rows = await db.driver.findMany({ where: { id: { in: ids } }, select: { id: true } });
  return rows.map((r) => r.id);
}

export type NoteInput = {
  meetingId: string;
  sessionId: string | null;
  body: string;
  driverIds: string[];
  lap?: number | null;
  /** team radio clip to attach (session notes only) */
  radio?: { url: string; at: string; driverId: string | null } | null;
};

/** DB columns for a radio clip; an unknown driver id is dropped, not an error. */
async function radioColumns(radio: RadioInput | null) {
  if (!radio) return { radioUrl: null, radioAt: null, radioDriverId: null };
  const driverId = radio.driverId ? ((await existingDriverIds([radio.driverId]))[0] ?? null) : null;
  return { radioUrl: radio.url, radioAt: radio.at, radioDriverId: driverId };
}

export async function createNote(input: NoteInput): Promise<ActionResult> {
  try {
    const meetingId = parseId(input?.meetingId, "Yarış haftası");
    const sessionId = parseOptionalId(input?.sessionId, "Seans");
    const { body, doc } = normalizeIncomingBody(input?.body);
    const driverIds = await existingDriverIds(parseIdList(input?.driverIds, "Pilot"));
    // A lap only makes sense on a session note.
    const lap = sessionId ? parseLap(input?.lap) : null;
    const radio = await radioColumns(sessionId ? parseRadio(input?.radio) : null);

    if (sessionId) {
      const session = await db.session.findUnique({
        where: { id: sessionId },
        select: { meetingId: true },
      });
      if (!session || session.meetingId !== meetingId) throw new DiaryInputError("Seans bulunamadı.");
    } else if ((await db.meeting.count({ where: { id: meetingId } })) === 0) {
      throw new DiaryInputError("Yarış haftası bulunamadı.");
    }

    const note = await db.note.create({
      data: {
        meetingId,
        sessionId,
        body,
        ...searchColumns(noteText(doc)),
        lap,
        ...radio,
        drivers: { create: driverIds.map((driverId) => ({ driverId })) },
      },
      select: { id: true },
    });
    refresh();
    return { ok: true, id: note.id };
  } catch (e) {
    return fail(e);
  }
}

export async function updateNote(input: {
  id: string;
  body: string;
  driverIds: string[];
  lap?: number | null;
  /** undefined = keep the attached clip; null = remove it */
  radio?: { url: string; at: string; driverId: string | null } | null;
}): Promise<ActionResult> {
  try {
    const id = parseId(input?.id, "Not");
    const lap = parseLap(input?.lap);
    let radio = {};
    if (input?.radio !== undefined) {
      // Same rule as createNote: a clip only on a session note.
      const note = await db.note.findUnique({ where: { id }, select: { sessionId: true } });
      radio = await radioColumns(note?.sessionId ? parseRadio(input.radio) : null);
    }
    const { body, doc } = normalizeIncomingBody(input?.body);
    const driverIds = await existingDriverIds(parseIdList(input?.driverIds, "Pilot"));

    await db.$transaction([
      db.note.update({ where: { id }, data: { body, ...searchColumns(noteText(doc)), lap, ...radio } }),
      db.noteDriver.deleteMany({ where: { noteId: id } }),
      db.noteDriver.createMany({ data: driverIds.map((driverId) => ({ noteId: id, driverId })) }),
    ]);
    refresh();
    return { ok: true, id };
  } catch (e) {
    if ((e as { code?: string })?.code === "P2025") return { ok: false, error: "Not bulunamadı." };
    return fail(e);
  }
}

export async function deleteNote(input: { id: string }): Promise<ActionResult> {
  try {
    const id = parseId(input?.id, "Not");
    await db.note.deleteMany({ where: { id } });
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function saveRaceRating(input: {
  meetingId: string;
  score: number;
  driverOfTheWeekId: string | null;
}): Promise<ActionResult> {
  try {
    const meetingId = parseId(input?.meetingId, "Yarış haftası");
    const score = parseScore(input?.score);
    const dotwId = parseOptionalId(input?.driverOfTheWeekId, "Pilot");
    if (dotwId && (await existingDriverIds([dotwId])).length === 0) {
      throw new DiaryInputError("Pilot bulunamadı.");
    }
    if ((await db.meeting.count({ where: { id: meetingId } })) === 0) {
      throw new DiaryInputError("Yarış haftası bulunamadı.");
    }

    await db.raceRating.upsert({
      where: { meetingId },
      create: { meetingId, score, driverOfTheWeekId: dotwId },
      update: { score, driverOfTheWeekId: dotwId },
    });
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function clearRaceRating(input: { meetingId: string }): Promise<ActionResult> {
  try {
    const meetingId = parseId(input?.meetingId, "Yarış haftası");
    await db.raceRating.deleteMany({ where: { meetingId } });
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}
