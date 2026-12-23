/**
 * Corner numbers and default map rotation.
 *
 * Source: the MultiViewer circuit API (the same source FastF1 uses for
 * `get_circuit_info`). Its coordinates are in the F1 live-timing frame, the
 * same frame as OpenF1 `location`, keyed by OpenF1 `circuit_key` and year.
 * It is an unofficial API, so everything here is best effort: if it fails
 * the map is still drawn, just without corner numbers and unrotated.
 *
 * Responses are cached in ApiCache (source MULTIVIEWER) via the shared fetcher.
 */
import { fetchJson } from "@/server/ingest/http";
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

/**
 * Rotations MultiViewer gets wrong, by our circuit id. It has no 2026 map of
 * Madring (it answers 0); 270 comes from comparing with the official track map.
 */
export const ROTATION_OVERRIDES: Readonly<Record<string, number>> = { madring: 270 };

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
  try {
    return parseMultiviewer(await fetchJson<MvCircuit>("MULTIVIEWER", `/circuits/${circuitKey}/${year}`));
  } catch {
    return null;
  }
}
