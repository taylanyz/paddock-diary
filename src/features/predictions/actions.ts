"use server";

import { refresh } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { PREDICTION_KINDS, PredictionInputError, validatePicks } from "./lib/scoring";

// Personal local app (CLAUDE.md §0): no auth, but server actions are plain POST
// endpoints, so every input is validated.

export type PredictionActionResult = { ok: true } | { ok: false; error: string };

/**
 * Saves the weekend's picks in one go. null removes a pick.
 * An unchanged pick keeps its createdAt; a changed pick gets createdAt = now, so
 * editing after the session start marks it "sonradan girildi" (see lib/scoring.ts).
 */
export async function savePredictions(input: { meetingId: string; picks: unknown }): Promise<PredictionActionResult> {
  try {
    const meetingId =
      typeof input?.meetingId === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(input.meetingId) ? input.meetingId : null;
    if (!meetingId || (await db.meeting.count({ where: { id: meetingId } })) === 0) {
      throw new PredictionInputError("Yarış haftası bulunamadı.");
    }
    const picks = validatePicks(input?.picks);

    const ids = [...new Set(Object.values(picks).filter((x): x is string => !!x))];
    if (ids.length) {
      const found = await db.driver.count({ where: { id: { in: ids } } });
      if (found !== ids.length) throw new PredictionInputError("Pilot bulunamadı.");
    }

    const existing = await db.prediction.findMany({
      where: { meetingId },
      select: { kind: true, driverId: true },
    });
    const current = new Map(existing.map((p) => [p.kind, p.driverId]));
    const now = new Date();

    const ops = PREDICTION_KINDS.flatMap<Prisma.PrismaPromise<unknown>>((kind) => {
      const next = picks[kind];
      const prev = current.get(kind) ?? null;
      if (next === prev) return [];
      if (next === null) return [db.prediction.deleteMany({ where: { meetingId, kind } })];
      return [
        db.prediction.upsert({
          where: { meetingId_kind: { meetingId, kind } },
          create: { meetingId, kind, driverId: next, createdAt: now },
          update: { driverId: next, createdAt: now },
        }),
      ];
    });
    if (ops.length) await db.$transaction(ops);
    refresh();
    return { ok: true };
  } catch (e) {
    if (e instanceof PredictionInputError) return { ok: false, error: e.message };
    console.error("[predictions]", e);
    return { ok: false, error: "Kaydedilemedi, tekrar dene." };
  }
}
