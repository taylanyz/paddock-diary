/** What a poster needs to know about a circuit and its latest race; plain data, safe to send to the client. */
export interface PosterCircuit {
  id: string;
  name: string;
  city: string | null;
  country: string | null;
  /** The circuit page, or null while the circuit is not in our database yet. */
  href: string | null;
  km: number | null;
  lat: number;
  lng: number;
  round: number;
  /** Race start (ISO). When `timeKnown` is false only the day is real. */
  at: string;
  timeKnown: boolean;
  /** Label the podium as fictional (CLAUDE.md §0). */
  isSample: boolean;
  /** Top three of that race, empty before it has been run. */
  top: PosterDriver[];
  rot: number;
  /** x, y, z in OpenF1's frame (~1/10 m); empty when there is no outline. */
  pts: [number, number, number][];
  /** number, x, y */
  corners: [number, number, number][];
}

export interface PosterDriver {
  code: string;
  name: string;
  team: string;
  /** CSS colour */
  color: string;
  photo: string | null;
}

/** A track point on the card: `g` on the ground, `t` on top of the relief, `d` depth, `m` metres above the lowest point. */
export interface CardPoint {
  x: number;
  g: number;
  t: number;
  d: number;
  m: number;
}

/** The card element; themes keep their cached layers on it. */
export type PosterElement = HTMLElement & {
  _l?: Record<string, HTMLCanvasElement>;
  _draw: (motion: number) => void;
};

/** One circuit's look. The drawings are plain JS (art/), this is the contract they follow. */
export interface Theme {
  /** One class name that styles the lettering and the steps. */
  cls?: string;
  /** Title markup (our own, static). */
  title?: string;
  place?: string;
  sub?: (c: PosterCircuit) => string;
  /** Podium markup; null keeps the normal podium. */
  podium?: (c: PosterCircuit, finished: boolean) => string | null;
  /** Extra behaviour on the card; returns its cleanup. */
  mount?: (card: PosterElement, c: PosterCircuit) => (() => void) | void;
  ground?: string;
  r1?: string;
  ink?: string;
  wall?: string;
  edge?: string;
  /** Mark after the number on each step. */
  suit?: string[];
  /** Where the track goes: x, y, width, height as fractions of the card. */
  box?: [number, number, number, number];
  tilt?: number;
  flat?: boolean | number;
  /** Fill the box with the turned outline; only for tracks that do not rotate. */
  fit?: boolean | number;
  /** Draws the whole card itself. */
  full?: (o: Record<string, unknown>) => void;
  rings?: (o: Record<string, unknown>) => void;
  over?: (o: Record<string, unknown>) => void;
}
