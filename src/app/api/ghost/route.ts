import type { NextRequest } from "next/server";
import { getGhostLap } from "@/features/ghost-car/server";

/**
 * GET /api/ghost?session=<sessionId>&driver=<driverId>[&lap=<n>]
 * One driver's lap as location samples [t ms from lap start, x, y] (fastest
 * lap when `lap` is missing) plus their lap list, for the ghost car.
 */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const session = q.get("session");
  const driver = q.get("driver");
  const lapParam = q.get("lap");
  const lap = lapParam ? Number(lapParam) : null;
  const id = /^[A-Za-z0-9_-]{1,64}$/;
  if (!session || !driver || !id.test(session) || !id.test(driver) || (lap !== null && !(Number.isInteger(lap) && lap >= 1 && lap <= 99))) {
    return Response.json({ ok: false, error: "bad-request" }, { status: 400 });
  }

  try {
    const result = await getGhostLap(session, driver, lap);
    return Response.json(result, { status: result.ok ? 200 : 404 });
  } catch (err) {
    console.error("ghost", err);
    return Response.json({ ok: false, error: "upstream" }, { status: 502 });
  }
}
