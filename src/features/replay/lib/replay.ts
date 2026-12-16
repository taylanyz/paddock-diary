/**
 * Replay data: pure functions shared by the builder (server) and the player
 * (browser). No Node or DOM APIs except `atob`/`btoa`, available in both.
 *
 * All times are integer milliseconds from `ReplayData.t0` (epoch ms).
 * Car positions are resampled to a fixed step and packed as Int16 pairs
 * (x, y) relative to `center`, divided by `scale`, in OpenF1's track frame
 * (the same frame as `Circuit.trackOutline`).
 */

export const MISSING = -32768;

export type ReplayStatusKind = "SC" | "VSC" | "RED";
export type ReplayStatus = { kind: ReplayStatusKind; from: number; to: number };
export type ReplayMessageKind = "SC" | "VSC" | "RED" | "FLAG" | "PENALTY" | "INFO";
export type ReplayMessage = { t: number; kind: ReplayMessageKind; text: string };

export type ReplayDriver = {
  number: number;
  driverId: string | null;
  code: string;
  name: string;
  team: string;
  color: string;
  /** base64 of little-endian Int16 [x0, y0, x1, y1, …], one pair per frame */
  xy: string;
  /** [t, position] at every change, sorted by t */
  pos: [number, number][];
  /** [t, gap to leader in s, or text such as "+1 LAP"] */
  gap: [number, number | string][];
  /** start time of each lap: laps[0] = lap 1 */
  laps: number[];
};

export type ReplayData = {
  version: 1;
  t0: number;
  stepMs: number;
  frames: number;
  center: [number, number];
  scale: number;
  /** start of each lap of the race (earliest car): leaderLaps[0] = lap 1 */
  leaderLaps: number[];
  /** end of the replay window, = (frames - 1) * stepMs */
  duration: number;
  drivers: ReplayDriver[];
  status: ReplayStatus[];
  messages: ReplayMessage[];
};

/* ───────────── Encoding ───────────── */

export function encodeInt16(values: Int16Array): string {
  const bytes = new Uint8Array(values.length * 2);
  const view = new DataView(bytes.buffer);
  values.forEach((v, i) => view.setInt16(i * 2, v, true));
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

export function decodeInt16(b64: string): Int16Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const view = new DataView(bytes.buffer);
  const out = new Int16Array(bytes.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = view.getInt16(i * 2, true);
  return out;
}

/* ───────────── Resampling ───────────── */

export type RawSample = { t: number; x: number; y: number };

/** Samples further apart than this are not interpolated (car in garage, data hole). */
const MAX_GAP_MS = 5_000;

/**
 * Linear resampling of one car's samples onto frames `i * stepMs`. Frames with
 * no sample within MAX_GAP_MS on both sides get MISSING. Input sorted by t.
 */
export function resample(
  samples: RawSample[],
  frames: number,
  stepMs: number,
  center: [number, number],
  scale: number,
): Int16Array {
  const out = new Int16Array(frames * 2).fill(MISSING);
  const q = (v: number, c: number) => Math.max(-32767, Math.min(32767, Math.round((v - c) / scale)));
  let j = 0;
  for (let i = 0; i < frames; i++) {
    const t = i * stepMs;
    while (j + 1 < samples.length && samples[j + 1].t <= t) j++;
    const a = samples[j];
    const b = samples[j + 1];
    if (!a || a.t > t) continue;
    let x: number, y: number;
    if (a.t === t || !b) {
      if (t - a.t > MAX_GAP_MS) continue;
      x = a.x;
      y = a.y;
    } else {
      if (b.t - a.t > MAX_GAP_MS) continue;
      const k = (t - a.t) / (b.t - a.t);
      x = a.x + (b.x - a.x) * k;
      y = a.y + (b.y - a.y) * k;
    }
    out[i * 2] = q(x, center[0]);
    out[i * 2 + 1] = q(y, center[1]);
  }
  return out;
}

/** Center and scale so that every point fits in Int16 with ~1/10 m precision. */
export function frameFor(points: { x: number; y: number }[]): { center: [number, number]; scale: number } {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  if (!Number.isFinite(minX)) return { center: [0, 0], scale: 1 };
  const span = Math.max(maxX - minX, maxY - minY);
  return { center: [Math.round((minX + maxX) / 2), Math.round((minY + maxY) / 2)], scale: Math.max(1, Math.ceil(span / 60_000)) };
}

/* ───────────── Race control ───────────── */

type RcMessage = { t: number; category: string; flag: string | null; scope?: string | null; message: string };

/** SC / VSC / red flag periods by time (same rules as the race story chart). */
export function statusPeriods(messages: RcMessage[], end: number): ReplayStatus[] {
  const out: ReplayStatus[] = [];
  const open = new Map<ReplayStatusKind, number>();
  const start = (k: ReplayStatusKind, t: number) => {
    if (!open.has(k)) open.set(k, t);
  };
  const stop = (k: ReplayStatusKind, t: number) => {
    const from = open.get(k);
    if (from === undefined) return;
    open.delete(k);
    out.push({ kind: k, from, to: Math.max(from, t) });
  };
  for (const m of messages) {
    const text = m.message.toUpperCase();
    if (m.category === "SafetyCar") {
      const vsc = text.includes("VSC") || text.includes("VIRTUAL");
      if (text.includes("DEPLOYED")) start(vsc ? "VSC" : "SC", m.t);
      // "SAFETY CAR IN THIS LAP" announces the end; the car is in about a lap later,
      // but the next green/"ENDING" message is not always sent, so close here.
      else if (text.includes("ENDING") || text.includes("IN THIS LAP")) stop(vsc ? "VSC" : "SC", m.t);
    } else if (m.category === "Flag" && m.scope !== "Sector") {
      if (m.flag === "RED") start("RED", m.t);
      else if (m.flag === "GREEN" || m.flag === "CLEAR") stop("RED", m.t);
    }
  }
  for (const [k, from] of open) out.push({ kind: k, from, to: end });
  return out.sort((a, b) => a.from - b.from);
}

/** Race control messages worth showing in the replay ticker. */
export function tickerMessages(messages: RcMessage[], from: number, to: number): ReplayMessage[] {
  const out: ReplayMessage[] = [];
  for (const m of messages) {
    if (m.t < from || m.t > to) continue;
    const text = m.message.toUpperCase();
    let kind: ReplayMessageKind | null = null;
    if (m.category === "SafetyCar") kind = text.includes("VSC") || text.includes("VIRTUAL") ? "VSC" : "SC";
    else if (m.category === "Flag" && m.flag === "RED") kind = "RED";
    else if (m.category === "Flag" && m.flag === "CHEQUERED") kind = "FLAG";
    else if (m.category === "Flag" && m.scope !== "Sector" && (m.flag === "GREEN" || m.flag === "CLEAR")) kind = "FLAG";
    else if (/PENALTY|STEWARDS|INVESTIGAT|BLACK AND WHITE/.test(text)) kind = "PENALTY";
    else if (/DRS|RETIRED|STOPPED|INCIDENT/.test(text)) kind = "INFO";
    if (kind) out.push({ t: m.t, kind, text: m.message });
  }
  return out;
}

/* ───────────── Lookups (player) ───────────── */

/** Index of the last entry with t <= time, or -1. Entries sorted by t. */
export function lastAt<T extends [number, ...unknown[]]>(entries: T[], time: number): number {
  let lo = 0, hi = entries.length - 1, ans = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (entries[mid][0] <= time) {
      ans = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return ans;
}

/** Number of lap starts at or before `time` (0 before the start). */
export function lapAt(lapStarts: number[], time: number): number {
  let lo = 0, hi = lapStarts.length - 1, ans = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lapStarts[mid] <= time) {
      ans = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return ans + 1;
}

/** Interpolated (x, y) in the track frame at `time`, or null when missing. */
export function positionAt(
  xy: Int16Array,
  data: Pick<ReplayData, "stepMs" | "frames" | "center" | "scale">,
  time: number,
): [number, number] | null {
  const f = Math.max(0, Math.min(data.frames - 1, time / data.stepMs));
  const i = Math.floor(f);
  const j = Math.min(i + 1, data.frames - 1);
  const ax = xy[i * 2], ay = xy[i * 2 + 1];
  const bx = xy[j * 2], by = xy[j * 2 + 1];
  if (ax === MISSING) return null;
  const k = f - i;
  const x = bx === MISSING ? ax : ax + (bx - ax) * k;
  const y = bx === MISSING ? ay : ay + (by - ay) * k;
  return [x * data.scale + data.center[0], y * data.scale + data.center[1]];
}

export type Standing = { index: number; position: number | null; gap: number | string | null };

/**
 * Running order at `time`: each driver's last reported position and gap.
 * Drivers with no position yet keep their array order (= classified order),
 * after those that have one.
 */
export function standingsAt(drivers: Pick<ReplayDriver, "pos" | "gap">[], time: number): Standing[] {
  const rows = drivers.map((d, index) => {
    const p = lastAt(d.pos, time);
    const g = lastAt(d.gap, time);
    return { index, position: p >= 0 ? d.pos[p][1] : null, gap: g >= 0 ? d.gap[g][1] : null };
  });
  return rows.sort((a, b) => (a.position ?? 999) - (b.position ?? 999) || a.index - b.index);
}

/**
 * A car is out of the race (retired, or parked in the garage) when it has not
 * started a lap for 3 minutes while the leader started at least two. Lapped
 * cars keep starting laps; under a red flag nobody does, so it stays false.
 */
export function isOutAt(carLaps: number[], leaderLaps: number[], time: number): boolean {
  if (!leaderLaps.length || time < leaderLaps[0]) return false;
  const own = lapAt(carLaps, time);
  const lastOwn = own > 0 ? carLaps[own - 1] : -Infinity;
  if (time - lastOwn < 180_000) return false;
  let leaderSince = 0;
  for (const t of leaderLaps) if (t > lastOwn && t <= time) leaderSince++;
  return leaderSince >= 2;
}

/** Last `count` ticker messages at or before `time`, newest first. */
export function recentMessages(messages: ReplayMessage[], time: number, count: number): ReplayMessage[] {
  const out: ReplayMessage[] = [];
  for (let i = messages.length - 1; i >= 0 && out.length < count; i--) {
    if (messages[i].t <= time) out.push(messages[i]);
  }
  return out;
}

/* ───────────── View ───────────── */

/**
 * Maps OpenF1 track-frame points into a `width`×`height` box: the same
 * rotation and y-flip as the track map (`geometry.project`), centred, with
 * `padding` around it.
 */
export function trackTransform(
  outline: [number, number, ...number[]][],
  rotation: number,
  width: number,
  height: number,
  padding: number,
): (x: number, y: number) => [number, number] {
  const r = (rotation * Math.PI) / 180;
  const c = Math.cos(r), s = Math.sin(r);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of outline) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const rot = (x: number, y: number): [number, number] => {
    const dx = x - cx, dy = y - cy;
    return [dx * c - dy * s, dx * s + dy * c];
  };
  let rMinX = Infinity, rMaxX = -Infinity, rMinY = Infinity, rMaxY = -Infinity;
  for (const [x, y] of outline) {
    const [rx, ry] = rot(x, y);
    if (rx < rMinX) rMinX = rx;
    if (rx > rMaxX) rMaxX = rx;
    if (ry < rMinY) rMinY = ry;
    if (ry > rMaxY) rMaxY = ry;
  }
  const spanX = rMaxX - rMinX || 1, spanY = rMaxY - rMinY || 1;
  const k = Math.min((width - 2 * padding) / spanX, (height - 2 * padding) / spanY);
  const ox = (width - spanX * k) / 2, oy = (height - spanY * k) / 2;
  return (x, y) => {
    const [rx, ry] = rot(x, y);
    return [ox + (rx - rMinX) * k, oy + (rMaxY - ry) * k];
  };
}

/** Height / width of the rotated outline, for sizing the canvas. */
export function trackAspect(outline: [number, number, ...number[]][], rotation: number): number {
  const f = trackTransform(outline, rotation, 1000, 1000, 0);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of outline) {
    const [sx, sy] = f(x, y);
    if (sx < minX) minX = sx;
    if (sx > maxX) maxX = sx;
    if (sy < minY) minY = sy;
    if (sy > maxY) maxY = sy;
  }
  return (maxY - minY || 1) / (maxX - minX || 1);
}

export function formatClock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(sec).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function formatGap(gap: number | string | null | undefined): string {
  if (gap == null) return "";
  if (typeof gap === "string") return gap.replace(/LAPS?/, "TUR");
  if (gap === 0) return "";
  return `+${gap.toFixed(1)}`;
}
