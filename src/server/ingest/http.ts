import type { ApiSource } from "@/generated/prisma/client";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { RateLimiter } from "./rate-limit";

/**
 * Cached JSON fetcher for OpenF1 and Jolpica.
 *
 * Every successful response is stored in ApiCache keyed by its full URL, and the
 * same URL is served from the database afterwards. Pass `refresh: true` to go to
 * the network again (e.g. while a season is still running).
 *
 * Empty responses (404 / [] / total 0) are NOT cached, so sessions that have not
 * happened yet are fetched again on the next run.
 */

// Limits from the docs (Dec 2026), kept slightly below the published values:
// (MultiViewer publishes none; 1 req/s.)
// OpenF1 free tier: 3 req/s, 30 req/min. Jolpica unauthenticated: 4 req/s burst, 500 req/h.
const limiters: Record<ApiSource, RateLimiter> = {
  OPENF1: new RateLimiter([
    { limit: 2, windowMs: 1_000 },
    { limit: 25, windowMs: 60_000 },
  ]),
  JOLPICA: new RateLimiter([
    { limit: 3, windowMs: 1_000 },
    { limit: 450, windowMs: 3_600_000 },
  ]),
  // Unofficial API with no published limits: stay conservative.
  MULTIVIEWER: new RateLimiter([{ limit: 1, windowMs: 1_000 }]),
};

export const BASE_URL: Record<ApiSource, string> = {
  OPENF1: "https://api.openf1.org/v1",
  JOLPICA: "https://api.jolpi.ca/ergast/f1",
  MULTIVIEWER: "https://api.multiviewer.app/api/v1",
};

export type FetchOptions = {
  refresh?: boolean;
  /**
   * false = never read or write ApiCache. For very large responses (location,
   * intervals) that are reduced to a compact form and stored elsewhere.
   */
  store?: boolean;
};

export const stats = { cacheHits: 0, networkRequests: 0 };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const MAX_ATTEMPTS = 5;

export class HttpError extends Error {
  constructor(
    readonly url: string,
    readonly status: number,
    body: string,
  ) {
    super(`GET ${url} → ${status}: ${body.slice(0, 200)}`);
  }
}

function isEmpty(body: unknown): boolean {
  if (Array.isArray(body)) return body.length === 0;
  const total = (body as { MRData?: { total?: string } })?.MRData?.total;
  return total !== undefined && Number(total) === 0;
}

/** When the cached response of `path` was fetched, or null if it is not cached. */
export async function cachedAt(source: ApiSource, path: string): Promise<Date | null> {
  const row = await db.apiCache.findUnique({
    where: { url: `${BASE_URL[source]}${path}` },
    select: { fetchedAt: true },
  });
  return row?.fetchedAt ?? null;
}

/** Fetch `path` (relative to the source's base URL, with query string) as JSON. */
export async function fetchJson<T>(
  source: ApiSource,
  path: string,
  opts: FetchOptions = {},
): Promise<T> {
  const url = `${BASE_URL[source]}${path}`;

  const store = opts.store !== false;
  if (store && !opts.refresh) {
    const cached = await db.apiCache.findUnique({ where: { url } });
    if (cached) {
      stats.cacheHits++;
      return cached.body as T;
    }
  }

  for (let attempt = 1; ; attempt++) {
    await limiters[source].acquire();
    stats.networkRequests++;
    let res: Response;
    try {
      res = await fetch(url, {
        headers: { Accept: "application/json", "User-Agent": "paddock-diary/0.1 (personal use)" },
      });
    } catch (err) {
      if (attempt >= MAX_ATTEMPTS) throw err;
      await sleep(1000 * 2 ** attempt);
      continue;
    }

    // OpenF1 answers 404 when a filter matches nothing.
    if (res.status === 404 && source === "OPENF1") return [] as T;

    if (res.status === 429 || res.status >= 500) {
      if (attempt >= MAX_ATTEMPTS) throw new HttpError(url, res.status, await res.text());
      const retryAfter = Number(res.headers.get("retry-after"));
      await sleep(retryAfter > 0 ? retryAfter * 1000 : 2000 * 2 ** attempt);
      continue;
    }
    if (!res.ok) throw new HttpError(url, res.status, await res.text());

    const body = (await res.json()) as T;
    if (store && !isEmpty(body)) {
      const json = body as Prisma.InputJsonValue;
      await db.apiCache.upsert({
        where: { url },
        create: { source, url, status: res.status, body: json },
        update: { status: res.status, body: json, fetchedAt: new Date() },
      });
    }
    return body;
  }
}
