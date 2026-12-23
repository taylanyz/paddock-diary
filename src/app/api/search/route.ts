import type { NextRequest } from "next/server";
import { quickSearch } from "@/features/search/quick-search";

/** GET /api/search?q=… → `{ ok, results }` for the quick search box. */
export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").slice(0, 100);
  try {
    return Response.json({ ok: true, results: await quickSearch(q) });
  } catch (err) {
    console.error("quick search", err);
    return Response.json({ ok: false, error: "server" }, { status: 500 });
  }
}
