/**
 * Corner numbers and default map rotation.
 *
 * Source: the MultiViewer circuit API (the same source FastF1 uses for
 * `get_circuit_info`). Its coordinates are in the F1 live-timing frame, the
 * same frame as OpenF1 `location`, keyed by OpenF1 `circuit_key` and year.
 * It is an unofficial API, so everything here is best effort: if it fails
 * the map is still drawn, just without corner numbers and unrotated.
 *
 * Not cached in ApiCache because ApiSource has no value for it; the result is
 * stored inside `Circuit.trackOutline` anyway, so it is fetched once.
 */
import type { TrackCorner } from "./types";

interface MvCorner {
  number?: number;
  letter?: string;
  angle?: number;
  trackPosition?: { x?: number; y?: number };
}

interface MvCircuit {
  rotation?: number;
  corners?: MvCorner[];
}

export interface CornerInfo {
  rotation: number;
  corners: TrackCorner[];
}

export function parseMultiviewer(data: MvCircuit): CornerInfo {
  return {
    rotation: Number(data.rotation ?? 0) || 0,
    corners: (data.corners ?? [])
      .filter((c) => c.trackPosition && typeof c.number === "number")
      .map((c) => ({
        number: c.number!,
        letter: c.letter ?? "",
        x: Number(c.trackPosition!.x ?? 0),
        y: Number(c.trackPosition!.y ?? 0),
        angle: Number(c.angle ?? 0),
      })),
  };
}

export async function fetchCornerInfo(circuitKey: number, year: number): Promise<CornerInfo | null> {
  const url = `https://api.multiviewer.app/api/v1/circuits/${circuitKey}/${year}`;
  try {
    const res = await fetch(url, { headers: { accept: "application/json", "user-agent": "paddock-diary" } });
    if (!res.ok) return null;
    return parseMultiviewer((await res.json()) as MvCircuit);
  } catch {
    return null;
  }
}
