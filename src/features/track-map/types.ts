/**
 * Shape stored in `Circuit.trackOutline` (JSON).
 *
 * Coordinates are kept in OpenF1's own frame (the F1 live-timing frame,
 * roughly 1/10 m) so that later phases (replay, ghost car, elevation) can
 * reuse the same frame without re-fetching. Rendering normalizes them.
 */
export type TrackPoint = [x: number, y: number, z: number];

export interface TrackCorner {
  number: number;
  letter: string; // "" or e.g. "a"
  x: number;
  y: number;
  /** Direction (degrees) in which to place the label, from the corner source. */
  angle: number;
}

export interface TrackOutline {
  version: 1;
  /** Closed loop, first point = start/finish line, in driving direction. */
  points: TrackPoint[];
  /** Map rotation in degrees so the track looks like the usual TV map. */
  rotation: number;
  corners: TrackCorner[];
  source: {
    sessionKey: number;
    driverNumber: number;
    lapNumber: number;
    rawPointCount: number;
    cornersFrom: "multiviewer" | null;
    builtAt: string;
  };
}

export function isTrackOutline(value: unknown): value is TrackOutline {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<TrackOutline>;
  return v.version === 1 && Array.isArray(v.points) && v.points.length >= 3;
}
