import type { NextRequest } from "next/server";
import { buildHeatmap, getProgress, type HeatmapKind } from "@/features/track-heatmap/server";

/**
 * POST /api/heatmap?session=<sessionId>&kind=brakes|overtakes
 *      → the heat map, built on first request (up to ~1–2 min under the
 *        OpenF1 rate limit), then served from cache.
 * GET  /api/heatmap?session=<sessionId>&kind=brakes|overtakes
 *      → progress of a running build: { done, total, label } or null.
 */
function params(request: NextRequest): { session: string; kind: HeatmapKind } | null {
  const session = request.nextUrl.searchParams.get("session");
  const kind = request.nextUrl.searchParams.get("kind");
  if (!session || (kind !== "brakes" && kind !== "overtakes")) return null;
  return { session, kind };
}

export async function GET(request: NextRequest) {
  const p = params(request);
  if (!p) return Response.json({ ok: false, error: "bad-request" }, { status: 400 });
  return Response.json({ ok: true, progress: getProgress(p.kind, p.session) });
}

export async function POST(request: NextRequest) {
  const p = params(request);
  if (!p) return Response.json({ ok: false, error: "bad-request" }, { status: 400 });
  try {
    const result = await buildHeatmap(p.kind, p.session);
    return Response.json(result, { status: result.ok ? 200 : 404 });
  } catch (err) {
    console.error("heatmap build", err);
    return Response.json({ ok: false, error: "upstream" }, { status: 502 });
  }
}
