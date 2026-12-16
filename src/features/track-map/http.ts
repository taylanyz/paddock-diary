/**
 * Minimal cached fetcher for the track-map work package.
 *
 * Temporary: once İP-1 lands `src/server/ingest/http.ts`, switch to it and
 * delete this file. Same idea: every URL is fetched once and stored in
 * `ApiCache`; later calls read from the database.
 */
import { db } from "@/lib/db";
import type { ApiSource } from "@/generated/prisma/client";

// OpenF1 free tier: 3 req/s and 30 req/min. Stay under both.
const MIN_GAP_MS = 2100;
let lastRequestAt = 0;

async function throttle() {
  const wait = lastRequestAt + MIN_GAP_MS - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastRequestAt = Date.now();
}

export async function cachedJson<T>(source: ApiSource, url: string): Promise<T> {
  const hit = await db.apiCache.findUnique({ where: { url } });
  if (hit && hit.status === 200) return hit.body as T;

  await throttle();
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  const body = (await res.json()) as T;
  await db.apiCache.upsert({
    where: { url },
    create: { source, url, status: res.status, body: body as object },
    update: { status: res.status, body: body as object, fetchedAt: new Date() },
  });
  return body;
}

export const OPENF1 = "https://api.openf1.org/v1";
