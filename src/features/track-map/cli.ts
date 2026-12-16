/**
 * Build track outlines from OpenF1 and store them in Circuit.trackOutline.
 *
 *   npx tsx src/features/track-map/cli.ts bahrain monza suzuka
 *   npx tsx src/features/track-map/cli.ts --all
 *   npx tsx src/features/track-map/cli.ts bahrain --year 2026 --session-key 1234
 *
 * Re-running is cheap: API responses come from ApiCache.
 */
import "dotenv/config";
import { db } from "@/lib/db";
import { buildOutline } from "./build-outline";

async function main() {
  const args = process.argv.slice(2);
  let year = 2026;
  let sessionKey: number | undefined;
  let all = false;
  const ids: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--year") year = Number(args[++i]);
    else if (a === "--session-key") sessionKey = Number(args[++i]);
    else if (a === "--all") all = true;
    else ids.push(a);
  }
  if (all) {
    const meetings = await db.meeting.findMany({ where: { seasonYear: year }, select: { circuitId: true } });
    ids.push(...new Set(meetings.map((m) => m.circuitId)));
  }
  if (ids.length === 0) {
    console.error("Usage: cli.ts <circuitId...> | --all  [--year 2026] [--session-key N]");
    process.exit(1);
  }
  let failed = 0;
  for (const circuitId of ids) {
    console.log(`\n▸ ${circuitId}`);
    try {
      await buildOutline({ circuitId, year, sessionKey, log: (m) => console.log(`  ${m}`) });
      console.log("  ✓ saved");
    } catch (e) {
      failed++;
      console.error(`  ✗ ${(e as Error).message}`);
    }
  }
  await db.$disconnect();
  process.exit(failed ? 1 : 0);
}

main();
