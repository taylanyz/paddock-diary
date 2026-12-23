/**
 * Small typed window events so features on the race week page can hand each
 * other work without importing one another (diary ↔ telemetry ↔ summary).
 */

/** Put a prepared draft into a session's "new note" editor. */
export const NOTE_DRAFT_EVENT = "paddock:note-draft";
export type NoteDraftDetail = {
  sessionId: string;
  /** Tiptap JSON document */
  doc: { type: "doc"; content?: unknown[] };
  driverIds: string[];
  /** lap to put in the note's lap field (optional) */
  lap?: number | null;
  /** team radio clip to attach to the note (optional) */
  radio?: RadioRef | null;
};

/** A team radio clip as notes store it. */
export type RadioRef = {
  /** OpenF1 recording_url (mp3) */
  url: string;
  /** ISO date of the clip */
  at: string;
  driverId: string | null;
};

/** Open the telemetry comparison of a session on given drivers and lap. */
export const COMPARE_LAPS_EVENT = "paddock:compare-laps";
export type CompareLapsDetail = {
  sessionId: string;
  driverA: string;
  driverB: string | null;
  /** null = each driver's fastest lap */
  lap: number | null;
  /** race/sprint: give driver B the same lap; otherwise B gets their fastest */
  sameLap: boolean;
};

/** Move a session's replay to the start of a lap and highlight drivers. */
export const REPLAY_SEEK_EVENT = "paddock:replay-seek";
export type ReplaySeekDetail = {
  sessionId: string;
  lap: number;
  driverIds: string[];
};

/*
 * A draft for a page that is not open yet (radio archive → race week). Kept in
 * memory: it only has to survive one client-side navigation.
 */
let pendingDraft: NoteDraftDetail | null = null;

export function setPendingNoteDraft(detail: NoteDraftDetail) {
  pendingDraft = detail;
}

/** The waiting draft of this session, once. */
export function takePendingNoteDraft(sessionId: string): NoteDraftDetail | null {
  if (pendingDraft?.sessionId !== sessionId) return null;
  const draft = pendingDraft;
  pendingDraft = null;
  return draft;
}

export function emitPageEvent(name: typeof NOTE_DRAFT_EVENT, detail: NoteDraftDetail): void;
export function emitPageEvent(name: typeof COMPARE_LAPS_EVENT, detail: CompareLapsDetail): void;
export function emitPageEvent(name: typeof REPLAY_SEEK_EVENT, detail: ReplaySeekDetail): void;
export function emitPageEvent(name: string, detail: unknown) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

export function onPageEvent(name: typeof NOTE_DRAFT_EVENT, fn: (d: NoteDraftDetail) => void): () => void;
export function onPageEvent(name: typeof COMPARE_LAPS_EVENT, fn: (d: CompareLapsDetail) => void): () => void;
export function onPageEvent(name: typeof REPLAY_SEEK_EVENT, fn: (d: ReplaySeekDetail) => void): () => void;
export function onPageEvent(name: string, fn: (d: never) => void) {
  const handler = (e: Event) => fn((e as CustomEvent).detail as never);
  window.addEventListener(name, handler);
  return () => window.removeEventListener(name, handler);
}
