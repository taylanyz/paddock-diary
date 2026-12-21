import { cacheLife } from "next/cache";
import { db } from "@/lib/db";
import { sessionCarNumbers } from "@/server/ingest/car-numbers";
import { openf1 } from "@/server/ingest/openf1";
import { timedLaps } from "@/features/telemetry/lib/trace";
import { getReplay, buildReplay } from "@/features/replay/server";
import { decodeInt16, lapAt, positionAt } from "@/features/replay/lib/replay";
import { isTrackOutline } from "@/features/track-map/types";
import {
  UNITS_PER_M,
  aggregateLaps,
  binLap,
  brakeZones,
  cornerFor,
  cornerPositions,
  groupPasses,
  inPit,
  joinSamples,
  pointAt,
  positionGains,
  projectToLoop,
  resampleLoop,
  straightLabel,
  type BinnedLap,
  type BrakeZone,
  type PassGroup,
  type PlacedPass,
} from "./lib/heatmap";

/**
 * Heat map builders. Raw OpenF1 responses go through the ingest layer
 * (`fetchJson` → ApiCache), the same URLs as the telemetry and ghost car
 * panels use, so a lap opened there is not fetched again. The aggregate is
 * memoised with "use cache"; after a server restart it is recomputed from
 * ApiCache in a few seconds, without network requests.
 */

/** Bin size along the track. */
const BIN_M = 10;
const LAP_MARGIN_MS = 1_000;
/** A car further than this from the outline is in the pit lane (or off). */
const OFF_TRACK = 10 * UNITS_PER_M;

export type HeatmapKind = "brakes" | "overtakes";
export type HeatmapError = "no-session" | "no-openf1" | "no-outline" | "no-results" | "not-race" | "no-data" | "upstream";

export type BrakeMap = {
  kind: "brakes";
  sessionId: string;
  /** bin centres on the track, OpenF1 frame */
  points: [number, number][];
  /** share of drivers braking per bin (0…1) */
  share: number[];
  /** mean speed per bin, km/h (null without data) */
  speed: (number | null)[];
  zones: BrakeZone[];
  /** drivers whose fastest lap could be used / drivers classified */
  drivers: number;
  driversTotal: number;
  binM: number;
};

export type OvertakeMap = {
  kind: "overtakes";
  sessionId: string;
  /** "openf1" = OpenF1 overtakes; "position" = position gains from the replay */
  source: "openf1" | "position";
  /** passes reported by the source, before filtering */
  reported: number;
  /** dropped: either car in the pit lane / no position */
  pit: number;
  noPosition: number;
  passes: PlacedPass[];
  groups: PassGroup[];
  laps: number;
};

export type HeatmapResult = { ok: true; data: BrakeMap | OvertakeMap } | { ok: false; error: HeatmapError };

/* ───────────── Progress (for the "hazırlanıyor…" state) ───────────── */

export type Progress = { done: number; total: number; label: string };
const progress = new Map<string, Progress>();
const key = (kind: HeatmapKind, sessionId: string) => `${kind}:${sessionId}`;

export function getProgress(kind: HeatmapKind, sessionId: string): Progress | null {
  return progress.get(key(kind, sessionId)) ?? null;
}

const running = new Map<string, Promise<HeatmapResult>>();
/** Keys whose cached result was produced in this server process. */
const warm = new Set<string>();

/**
 * Build (or wait for the running build of) one heat map.
 *
 * The first request in a server process runs the uncached builder, which
 * fills ApiCache (and the replay) with progress reporting; the "use cache"
 * function then recomputes from the database in a second or two. This keeps
 * the slow network part outside the cache fill (Next times fills out) and
 * keeps progress reporting outside the cached scope.
 */
export function buildHeatmap(kind: HeatmapKind, sessionId: string): Promise<HeatmapResult> {
  const k = key(kind, sessionId);
  let p = running.get(k);
  if (!p) {
    p = (async () => {
      if (!warm.has(k)) {
        const report = (v: Progress) => progress.set(k, v);
        const first = kind === "brakes" ? await computeBrakes(sessionId, report) : await computeOvertakes(sessionId, report);
        if (!first.ok) return first;
      }
      const result = kind === "brakes" ? await brakeMap(sessionId) : await overtakeMap(sessionId);
      warm.add(k);
      return result;
    })().finally(() => {
      running.delete(k);
      progress.delete(k);
    });
    running.set(k, p);
  }
  return p;
}

/* ───────────── Braking ───────────── */

async function brakeMap(sessionId: string): Promise<HeatmapResult> {
  "use cache";
  cacheLife("max");
  // A thrown error (OpenF1 down, rate limit) is not cached: the next request retries.
  return computeBrakes(sessionId);
}

async function loadSession(sessionId: string) {
  return db.session.findUnique({
    where: { id: sessionId },
    select: {
      type: true,
      openf1SessionKey: true,
      meeting: { select: { openf1MeetingKey: true, circuit: { select: { trackOutline: true } } } },
      results: {
        orderBy: [{ position: { sort: "asc", nulls: "last" } }],
        select: { driver: { select: { id: true, code: true, lastName: true, permanentNo: true } } },
      },
    },
  });
}

type Report = (p: Progress) => void;
const quiet: Report = () => {};

/** Uncached build (scripts; the app goes through `buildHeatmap`). */
export async function computeBrakes(sessionId: string, report: Report = quiet): Promise<HeatmapResult> {
  const session = await loadSession(sessionId);
  if (!session) return { ok: false, error: "no-session" };
  const sessionKey = session.openf1SessionKey;
  if (!sessionKey) return { ok: false, error: "no-openf1" };
  const outline = session.meeting.circuit.trackOutline;
  if (!isTrackOutline(outline)) return { ok: false, error: "no-outline" };
  if (!session.results.length) return { ok: false, error: "no-results" };

  const loop = resampleLoop(outline.points, BIN_M * UNITS_PER_M);
  const bins = loop.x.length;
  const corners = cornerPositions(loop, outline.corners);

  const drivers = session.results.map((r) => r.driver);
  const numbers = await sessionCarNumbers(session.meeting.openf1MeetingKey, sessionKey, drivers);
  const laps = await openf1.laps(sessionKey);

  const binned: BinnedLap[] = [];
  for (const [i, d] of drivers.entries()) {
    report({ done: i, total: drivers.length, label: d.code ?? d.lastName });
    const no = numbers.get(d.id);
    if (no == null) continue;
    const rows = laps.filter((r) => r.driver_number === no);
    const { laps: timed, fastest } = timedLaps(rows);
    const row = rows.find((r) => r.lap_number === fastest);
    const info = timed.find((l) => l.lap === fastest);
    if (!row?.date_start || !info) continue;
    // Same windows as telemetry and ghost car → same ApiCache entries.
    const start = Date.parse(row.date_start);
    const from = new Date(start - LAP_MARGIN_MS).toISOString();
    const to = new Date(start + info.ms + LAP_MARGIN_MS).toISOString();
    const car = await openf1.carData(sessionKey, no, from, to);
    const loc = await openf1.lapLocation(sessionKey, no, from, to);
    // Keep only the lap itself (margins are for interpolation at the ends).
    const samples = joinSamples(car, loc, row.date_start).filter((s) => s.t >= 0 && s.t <= info.ms);
    const lap = binLap(loop, samples, bins);
    if (lap) binned.push(lap);
  }
  if (!binned.length) return { ok: false, error: "no-data" };

  const agg = aggregateLaps(binned, bins);
  const zones = brakeZones(agg, binned, loop.length, corners);
  const w = loop.length / bins;
  const points = Array.from({ length: bins }, (_, b) => {
    const p = pointAt(loop, (b + 0.5) * w);
    return [Math.round(p[0]), Math.round(p[1])] as [number, number];
  });

  return {
    ok: true,
    data: {
      kind: "brakes",
      sessionId,
      points,
      share: agg.share,
      speed: agg.speed.map((v) => (Number.isFinite(v) ? v : null)),
      zones,
      drivers: binned.length,
      driversTotal: drivers.length,
      binM: BIN_M,
    },
  };
}

/* ───────────── Overtakes ───────────── */

async function overtakeMap(sessionId: string): Promise<HeatmapResult> {
  "use cache";
  cacheLife("max");
  return computeOvertakes(sessionId);
}

/** Uncached build (scripts; the app goes through `buildHeatmap`). */
export async function computeOvertakes(sessionId: string, report: Report = quiet): Promise<HeatmapResult> {
  const session = await loadSession(sessionId);
  if (!session) return { ok: false, error: "no-session" };
  if (session.type !== "RACE" && session.type !== "SPRINT") return { ok: false, error: "not-race" };
  const sessionKey = session.openf1SessionKey;
  if (!sessionKey) return { ok: false, error: "no-openf1" };
  const outline = session.meeting.circuit.trackOutline;
  if (!isTrackOutline(outline)) return { ok: false, error: "no-outline" };
  if (!session.results.length) return { ok: false, error: "no-results" };
  report({ done: 0, total: 1, label: "geçişler" });
  const [reportedRows, pits] = await Promise.all([openf1.overtakes(sessionKey), openf1.pit(sessionKey)]);

  // Car positions come from the stored replay (no extra requests); build it if needed.
  let replay = await getReplay(sessionId);
  if (!replay) {
    report({ done: 0, total: 1, label: "konum verisi" });
    replay = await buildReplay(sessionId, (m) => {
      const hit = /\((\d+)\/(\d+)\)/.exec(m);
      if (hit) report({ done: Number(hit[1]) - 1, total: Number(hit[2]), label: m.replace(/^location /, "") });
    });
  }
  const data = replay;
  const xy = new Map(data.drivers.map((d) => [d.number, decodeInt16(d.xy)]));
  const code = new Map(data.drivers.map((d) => [d.number, d.code]));

  const loop = resampleLoop(outline.points, BIN_M * UNITS_PER_M);
  const corners = cornerPositions(loop, outline.corners);

  const pitWindows = new Map<number, [number, number][]>();
  for (const p of pits) {
    // `date` is not the lane entry: passes on a car in the lane show up
    // ~10 s before it (Abu Dhabi 2026), so the window spans a lane time both ways.
    const at = Date.parse(p.date) - data.t0;
    const lane = (p.pit_duration ?? 30) * 1000;
    const list = pitWindows.get(p.driver_number) ?? [];
    list.push([at - lane, at + lane]);
    pitWindows.set(p.driver_number, list);
  }

  const source: OvertakeMap["source"] = reportedRows.length ? "openf1" : "position";
  const raw = reportedRows.length
    ? reportedRows.map((o) => ({ t: Date.parse(o.date) - data.t0, by: o.overtaking_driver_number, on: o.overtaken_driver_number }))
    : positionGains(data.drivers).filter((g) => g.on > 0);

  const where = (no: number, t: number) => {
    const arr = xy.get(no);
    const p = arr ? positionAt(arr, data, t) : null;
    return p ? { p, pr: projectToLoop(loop, p[0], p[1]) } : null;
  };

  let pit = 0, noPosition = 0;
  const passes: PlacedPass[] = [];
  for (const o of raw) {
    if (inPit(pitWindows.get(o.by) ?? [], o.t) || inPit(pitWindows.get(o.on) ?? [], o.t)) {
      pit++;
      continue;
    }
    const a = where(o.by, o.t);
    if (!a) {
      noPosition++;
      continue;
    }
    const b = where(o.on, o.t);
    if (a.pr.d > OFF_TRACK || (b && b.pr.d > OFF_TRACK)) {
      pit++;
      continue;
    }
    passes.push({
      t: o.t,
      lap: Math.max(1, lapAt(data.leaderLaps, o.t)),
      by: o.by,
      on: o.on,
      byCode: code.get(o.by) ?? String(o.by),
      onCode: code.get(o.on) ?? String(o.on),
      s: Math.round(a.pr.s),
      x: Math.round(a.p[0]),
      y: Math.round(a.p[1]),
      // A pass is usually completed in or just after the corner.
      corner:
        cornerFor(corners, a.pr.s, loop.length, 60 * UNITS_PER_M, 200 * UNITS_PER_M)?.label ??
        straightLabel(corners, a.pr.s, loop.length),
    });
  }

  return {
    ok: true,
    data: {
      kind: "overtakes",
      sessionId,
      source,
      reported: raw.length,
      pit,
      noPosition,
      passes,
      groups: groupPasses(passes, corners),
      laps: data.leaderLaps.length,
    },
  };
}

/* ───────────── Panel options ───────────── */

export type HeatmapSessionOption = { id: string; type: string; brakes: boolean; overtakes: boolean };

/** The weekend's sessions that can feed a heat map (OpenF1 data and results). */
export async function heatmapSessions(sessionIds: string[]): Promise<HeatmapSessionOption[]> {
  const rows = await db.session.findMany({
    where: { id: { in: sessionIds } },
    select: { id: true, type: true, openf1SessionKey: true, _count: { select: { results: true } } },
  });
  return rows
    .filter((s) => s.openf1SessionKey && s._count.results > 0)
    .map((s) => ({ id: s.id, type: s.type, brakes: true, overtakes: s.type === "RACE" || s.type === "SPRINT" }));
}
