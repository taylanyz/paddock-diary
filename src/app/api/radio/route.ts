import type { NextRequest } from "next/server";
import { getSessionRadio } from "@/features/team-radio/server";

/**
 * GET /api/radio?session=<sessionId> → `{ ok, clips }`: the session's team
 * radio clips (`at` in epoch ms) with driver, code and team colour.
 */
export async function GET(request: NextRequest) {
  const session = request.nextUrl.searchParams.get("session");
  if (!session || !/^[A-Za-z0-9_-]{1,64}$/.test(session)) {
    return Response.json({ ok: false, error: "bad-request" }, { status: 400 });
  }

  try {
    const res = await getSessionRadio(session);
    if (!res.ok) return Response.json({ ok: false, error: res.reason }, { status: 404 });
    return Response.json({ ok: true, clips: res.clips });
  } catch (err) {
    console.error("team radio", err);
    return Response.json({ ok: false, error: "upstream" }, { status: 502 });
  }
}
