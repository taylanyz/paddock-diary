import type { NextRequest } from "next/server";
import { getLapTelemetry } from "@/features/telemetry/server";

/**
 * GET /api/telemetry?session=<sessionId>&driver=<driverId>[&lap=<n>]
 * One driver's lap trace (fastest lap when `lap` is missing) plus their lap list.
 */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const session = q.get("session");
  const driver = q.get("driver");
  const lapParam = q.get("lap");
  const lap = lapParam ? Number(lapParam) : null;
  if (!session || !driver || (lap !== null && !Number.isInteger(lap))) {
    return Response.json({ ok: false, error: "bad-request" }, { status: 400 });
  }

  try {
    const result = await getLapTelemetry(session, driver, lap);
    return Response.json(result, { status: result.ok ? 200 : 404 });
  } catch (err) {
    console.error("telemetry", err);
    return Response.json({ ok: false, error: "upstream" }, { status: 502 });
  }
}
