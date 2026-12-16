import type { NextRequest } from "next/server";
import { buildReplay, getReplay, replayAvailability } from "@/features/replay/server";

/**
 * GET  /api/replay?session=<sessionId> → the stored replay, or 404 `not-built`.
 * POST /api/replay?session=<sessionId> → build it from OpenF1 (about a minute:
 *      one `location` request per car under the rate limit), then return it.
 */
export async function GET(request: NextRequest) {
  const session = request.nextUrl.searchParams.get("session");
  if (!session) return Response.json({ ok: false, error: "bad-request" }, { status: 400 });

  const data = await getReplay(session);
  if (!data) return Response.json({ ok: false, error: "not-built" }, { status: 404 });
  return Response.json({ ok: true, data });
}

export async function POST(request: NextRequest) {
  const session = request.nextUrl.searchParams.get("session");
  if (!session) return Response.json({ ok: false, error: "bad-request" }, { status: 400 });

  const available = await replayAvailability(session);
  if (!available.ok) return Response.json({ ok: false, error: available.reason }, { status: 404 });

  try {
    const data = await buildReplay(session, (m) => console.log(`[replay ${session}] ${m}`));
    return Response.json({ ok: true, data });
  } catch (err) {
    console.error("replay build", err);
    return Response.json({ ok: false, error: "upstream" }, { status: 502 });
  }
}
