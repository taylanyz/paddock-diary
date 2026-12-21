/**
 * Prediction vs result: pure scoring, locking and season accuracy.
 *
 * Scoring (per weekend, max 4 points):
 *   - POLE: exact = 1, otherwise 0. "Pole" is P1 in qualifying (grid penalties are ignored).
 *   - P1, P2, P3: exact spot = 1; the driver is on the podium but in another
 *     spot = 0.5 ("partial"); otherwise 0.
 *
 * Locking: a prediction locks when the session it is about starts
 * (qualifying for POLE, race for P1–P3; Session.startsAt). The 2026 season is
 * already over and the user wants to backfill, so we do NOT block entries after
 * the start. Instead a prediction whose createdAt is after the start is marked
 * "sonradan girildi" (late) and is left out of the accuracy rate. Both counts
 * (on time only / all) are shown. Changing a pick re-stamps createdAt, so a pick
 * edited after the start also becomes late.
 */

export const PREDICTION_KINDS = ["POLE", "P1", "P2", "P3"] as const;
export type PredictionKind = (typeof PREDICTION_KINDS)[number];

export const KIND_LABELS: Record<PredictionKind, { long: string; short: string }> = {
  POLE: { long: "Pole", short: "Pole" },
  P1: { long: "Kazanan", short: "P1" },
  P2: { long: "İkinci", short: "P2" },
  P3: { long: "Üçüncü", short: "P3" },
};

export const POINTS = { hit: 1, partial: 0.5, miss: 0 } as const;
export const MAX_WEEKEND_SCORE = PREDICTION_KINDS.length * POINTS.hit;

/** hit = exact, partial = podium driver in the wrong podium spot, pending = no result yet. */
export type Outcome = "hit" | "partial" | "miss" | "pending" | "empty";

/** The session a prediction kind is about. */
export function sessionTypeFor(kind: PredictionKind): "QUALIFYING" | "RACE" {
  return kind === "POLE" ? "QUALIFYING" : "RACE";
}

/** Actual results: qualifying pole, race podium (driver ids, null when unknown). */
export type Actuals = {
  pole: string | null;
  podium: [string | null, string | null, string | null];
};

export function actualFor(kind: PredictionKind, a: Actuals): string | null {
  if (kind === "POLE") return a.pole;
  return a.podium[Number(kind.slice(1)) - 1] ?? null;
}

export function outcomeFor(kind: PredictionKind, driverId: string | null, a: Actuals): Outcome {
  if (!driverId) return "empty";
  const actual = actualFor(kind, a);
  if (!actual) return "pending";
  if (actual === driverId) return "hit";
  if (kind !== "POLE" && a.podium.includes(driverId)) return "partial";
  return "miss";
}

export function pointsFor(o: Outcome): number {
  return o === "hit" || o === "partial" || o === "miss" ? POINTS[o] : 0;
}

/** Late = entered (or last changed) after the session it is about started. */
export function isLate(createdAt: Date, sessionStart: Date | null): boolean {
  return sessionStart != null && createdAt.getTime() > sessionStart.getTime();
}

/** Locked (for the "on time" rule) once the session has started. */
export function isLocked(sessionStart: Date | null, now: Date): boolean {
  return sessionStart != null && now.getTime() >= sessionStart.getTime();
}

export type PickInput = {
  kind: PredictionKind;
  driverId: string;
  createdAt: Date;
};

export type ScoredPick = {
  kind: PredictionKind;
  driverId: string | null;
  actualId: string | null;
  outcome: Outcome;
  points: number;
  late: boolean;
};

export type WeekendScore = {
  picks: ScoredPick[];
  /** points over every pick with a result (late included) */
  score: number;
  /** points over on-time picks only */
  onTimeScore: number;
  /** number of picks that already have a result */
  decided: number;
  /** some picks exist */
  any: boolean;
};

export function scoreWeekend(
  picks: PickInput[],
  actuals: Actuals,
  starts: { QUALIFYING: Date | null; RACE: Date | null },
): WeekendScore {
  const byKind = new Map(picks.map((p) => [p.kind, p]));
  const scored = PREDICTION_KINDS.map<ScoredPick>((kind) => {
    const p = byKind.get(kind);
    const outcome = outcomeFor(kind, p?.driverId ?? null, actuals);
    return {
      kind,
      driverId: p?.driverId ?? null,
      actualId: actualFor(kind, actuals),
      outcome,
      points: pointsFor(outcome),
      late: p ? isLate(p.createdAt, starts[sessionTypeFor(kind)]) : false,
    };
  });
  const decided = scored.filter((s) => s.outcome === "hit" || s.outcome === "partial" || s.outcome === "miss");
  return {
    picks: scored,
    score: decided.reduce((n, s) => n + s.points, 0),
    onTimeScore: decided.filter((s) => !s.late).reduce((n, s) => n + s.points, 0),
    decided: decided.length,
    any: picks.length > 0,
  };
}

/** x hits out of y decided picks. */
export type Ratio = { hits: number; total: number };
export type AccuracyLine = { onTime: Ratio; all: Ratio };
export type SeasonAccuracy = {
  pole: AccuracyLine;
  winner: AccuracyLine;
  /** exact podium spots (P1–P3), partials do not count as hits */
  podium: AccuracyLine;
  /** weekends with at least one prediction */
  weekends: number;
  points: { onTime: number; all: number };
  lateCount: number;
};

const zero = (): AccuracyLine => ({
  onTime: { hits: 0, total: 0 },
  all: { hits: 0, total: 0 },
});

function add(line: AccuracyLine, p: ScoredPick) {
  const hit = p.outcome === "hit" ? 1 : 0;
  line.all.total++;
  line.all.hits += hit;
  if (!p.late) {
    line.onTime.total++;
    line.onTime.hits += hit;
  }
}

/** Season accuracy from scored weekends. Only picks with a result count. */
export function seasonAccuracy(weekends: WeekendScore[]): SeasonAccuracy {
  const acc: SeasonAccuracy = {
    pole: zero(),
    winner: zero(),
    podium: zero(),
    weekends: 0,
    points: { onTime: 0, all: 0 },
    lateCount: 0,
  };
  for (const w of weekends) {
    if (!w.any) continue;
    acc.weekends++;
    acc.points.all += w.score;
    acc.points.onTime += w.onTimeScore;
    for (const p of w.picks) {
      if (p.driverId && p.late) acc.lateCount++;
      if (p.outcome !== "hit" && p.outcome !== "partial" && p.outcome !== "miss") continue;
      if (p.kind === "POLE") add(acc.pole, p);
      else {
        add(acc.podium, p);
        if (p.kind === "P1") add(acc.winner, p);
      }
    }
  }
  return acc;
}

/** "2,5" style number for the Turkish UI. */
export function formatPoints(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(".", ",");
}

/** Percentage or null when nothing is decided. */
export function rate(r: Ratio): number | null {
  return r.total === 0 ? null : Math.round((r.hits / r.total) * 100);
}

/**
 * Validates a full set of picks from the form. Each value is a driver id or
 * null (= no pick / remove). P1–P3 must be different drivers.
 */
export function validatePicks(raw: unknown): Record<PredictionKind, string | null> {
  if (!raw || typeof raw !== "object") throw new PredictionInputError("Tahmin geçersiz.");
  const r = raw as Record<string, unknown>;
  const out = {} as Record<PredictionKind, string | null>;
  for (const kind of PREDICTION_KINDS) {
    const v = r[kind];
    if (v === null || v === undefined || v === "") out[kind] = null;
    else if (typeof v === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(v)) out[kind] = v;
    else throw new PredictionInputError("Pilot bulunamadı.");
  }
  const podium = [out.P1, out.P2, out.P3].filter(Boolean);
  if (new Set(podium).size !== podium.length) {
    throw new PredictionInputError("Podyumda aynı pilotu iki kez seçemezsin.");
  }
  return out;
}

/** An error whose message is meant for the user (Turkish UI text). */
export class PredictionInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PredictionInputError";
  }
}
