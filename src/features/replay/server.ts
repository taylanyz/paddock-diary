import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { sessionCarNumbers } from "@/server/ingest/car-numbers";
import { openf1 } from "@/server/ingest/openf1";
import {
  encodeInt16,
  frameFor,
  resample,
  statusPeriods,
  tickerMessages,
  type RawSample,
  type ReplayData,
  type ReplayDriver,
} from "./lib/replay";

/**
 * Replay builder. Runs once per race/sprint, when the user asks for it:
 * one `location` request per car (not cached, ~4 MB each) plus `position`,
 * `intervals`, `laps` and `race_control`. Only the compact result is stored
 * in SessionReplay (~1–2 MB for a full race).
 */

const STEP_MS = 500;
/** Formation lap and grid before lap 1. */
const BEFORE_START_MS = 180_000;
const AFTER_END_MS = 60_000;
const FALLBACK_COLORS = ["#2FD3C0", "#FFB020", "#B79CFF", "#FF8A3D", "#9A9FAB"];

export type ReplayAvailability =
  | { ok: true; built: boolean }
  | { ok: false; reason: "no-session" | "not-race" | "no-openf1" | "no-results" };

export async function replayAvailability(sessionId: string): Promise<ReplayAvailability> {
  const s = await db.session.findUnique({
    where: { id: sessionId },
    select: { type: true, openf1SessionKey: true, _count: { select: { results: true } }, replay: { select: { builtAt: true } } },
  });
  if (!s) return { ok: false, reason: "no-session" };
  if (s.type !== "RACE" && s.type !== "SPRINT") return { ok: false, reason: "not-race" };
  if (!s.openf1SessionKey) return { ok: false, reason: "no-openf1" };
  if (!s._count.results) return { ok: false, reason: "no-results" };
  return { ok: true, built: !!s.replay };
}

export async function getReplay(sessionId: string): Promise<ReplayData | null> {
  const row = await db.sessionReplay.findUnique({ where: { sessionId }, select: { data: true } });
  return (row?.data as ReplayData | undefined) ?? null;
}

const building = new Map<string, Promise<ReplayData>>();

/** Build (or wait for the running build of) a session's replay. */
export function buildReplay(sessionId: string, log: (m: string) => void = () => {}): Promise<ReplayData> {
  let p = building.get(sessionId);
  if (!p) {
    p = doBuild(sessionId, log).finally(() => building.delete(sessionId));
    building.set(sessionId, p);
  }
  return p;
}

async function doBuild(sessionId: string, log: (m: string) => void): Promise<ReplayData> {
  const session = await db.session.findUnique({
    where: { id: sessionId },
    select: {
      openf1SessionKey: true,
      meeting: { select: { openf1MeetingKey: true } },
      results: {
        orderBy: [{ position: { sort: "asc", nulls: "last" } }],
        select: {
          driver: { select: { id: true, code: true, firstName: true, lastName: true, permanentNo: true } },
          team: { select: { name: true, colorHex: true } },
        },
      },
    },
  });
  const sessionKey = session?.openf1SessionKey;
  if (!session || !sessionKey) throw new Error("Session has no OpenF1 key");

  const numbers = await sessionCarNumbers(
    session.meeting.openf1MeetingKey,
    sessionKey,
    session.results.map((r) => r.driver),
  );
  const [laps, messages, positions] = await Promise.all([
    openf1.laps(sessionKey),
    openf1.raceControl(sessionKey),
    openf1.position(sessionKey),
  ]);
  if (!laps.length) throw new Error("No laps for session");

  // Replay window: from before lap 1 to the end of the last lap.
  const lapStart = new Map<number, number>(); // lap → earliest start
  let lastEnd = 0;
  for (const l of laps) {
    if (!l.date_start) continue;
    const t = Date.parse(l.date_start);
    const prev = lapStart.get(l.lap_number);
    if (prev === undefined || t < prev) lapStart.set(l.lap_number, t);
    if (l.lap_duration) lastEnd = Math.max(lastEnd, t + l.lap_duration * 1000);
  }
  const firstLap = lapStart.get(1) ?? (lapStart.get(2) ?? Math.min(...lapStart.values())) - 120_000;
  const t0 = firstLap - BEFORE_START_MS;
  const tEnd = (lastEnd || Math.max(...lapStart.values()) + 120_000) + AFTER_END_MS;
  const frames = Math.floor((tEnd - t0) / STEP_MS) + 1;
  const from = new Date(t0).toISOString();
  const to = new Date(tEnd).toISOString();
  log(`window ${from} → ${to} (${frames} frames)`);

  // Cars: classified drivers in result order, then any other car numbers seen in laps.
  type Car = { number: number; driverId: string | null; code: string; name: string; team: string; color: string };
  const cars: Car[] = [];
  session.results.forEach((r, i) => {
    const no = numbers.get(r.driver.id);
    if (no == null) return;
    cars.push({
      number: no,
      driverId: r.driver.id,
      code: r.driver.code ?? r.driver.lastName.slice(0, 3).toUpperCase(),
      name: `${r.driver.firstName} ${r.driver.lastName}`,
      team: r.team.name,
      color: r.team.colorHex ? `#${r.team.colorHex}` : FALLBACK_COLORS[i % FALLBACK_COLORS.length],
    });
  });

  // Location, one car at a time (rate limit), then a common Int16 frame.
  const raw = new Map<number, RawSample[]>();
  for (const [i, car] of cars.entries()) {
    log(`location ${car.code} (${i + 1}/${cars.length})`);
    const rows = await openf1.location(sessionKey, car.number, from, to);
    raw.set(
      car.number,
      rows
        .filter((r) => r.x !== 0 || r.y !== 0 || r.z !== 0)
        .map((r) => ({ t: Date.parse(r.date) - t0, x: r.x, y: r.y }))
        .sort((a, b) => a.t - b.t),
    );
  }
  const { center, scale } = frameFor([...raw.values()].flat());

  log("intervals");
  const intervals = await openf1.intervals(sessionKey);

  const drivers: ReplayDriver[] = cars.map((car) => {
    const pos = positions
      .filter((p) => p.driver_number === car.number)
      .map((p) => [Date.parse(p.date) - t0, p.position] as [number, number])
      .sort((a, b) => a[0] - b[0]);
    const gap = intervals
      .filter((p) => p.driver_number === car.number && p.gap_to_leader != null)
      .map((p) => {
        const g = p.gap_to_leader!;
        return [Date.parse(p.date) - t0, typeof g === "number" ? Math.round(g * 10) / 10 : g] as [number, number | string];
      })
      .filter(([t]) => t >= 0 && t <= tEnd - t0)
      .sort((a, b) => a[0] - b[0]);
    const carLaps = laps
      .filter((l) => l.driver_number === car.number && l.date_start)
      .sort((a, b) => a.lap_number - b.lap_number)
      .map((l) => Date.parse(l.date_start!) - t0);
    return {
      ...car,
      xy: encodeInt16(resample(raw.get(car.number) ?? [], frames, STEP_MS, center, scale)),
      pos: dedupe(pos),
      gap: dedupe(gap),
      laps: carLaps,
    };
  });

  const rc = messages.map((m) => ({ ...m, t: Date.parse(m.date) - t0 }));
  const duration = (frames - 1) * STEP_MS;
  const data: ReplayData = {
    version: 1,
    t0,
    stepMs: STEP_MS,
    frames,
    center,
    scale,
    leaderLaps: [...lapStart.entries()].sort((a, b) => a[0] - b[0]).map(([, t]) => t - t0),
    duration,
    drivers,
    status: statusPeriods(rc, duration),
    messages: tickerMessages(rc, 0, duration),
  };

  await db.sessionReplay.upsert({
    where: { sessionId },
    create: { sessionId, data: data as unknown as Prisma.InputJsonValue },
    update: { data: data as unknown as Prisma.InputJsonValue, builtAt: new Date() },
  });
  log("saved");
  return data;
}

/** Drop entries whose value equals the previous one. */
function dedupe<T extends [number, unknown]>(rows: T[]): T[] {
  return rows.filter((r, i) => i === 0 || r[1] !== rows[i - 1][1]);
}
