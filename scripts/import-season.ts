/**
 * Import a season from Jolpica + OpenF1 into the database.
 *
 *   npm run import -- 2026            # first run fetches, later runs read ApiCache
 *   npm run import -- 2026 --refresh  # go to the APIs again (season still running)
 *   npm run import -- 2026 --no-openf1
 */
import "dotenv/config";
import { db } from "@/lib/db";
import { stats } from "@/server/ingest/http";
import { importSeason } from "@/server/ingest/import-season";
import { prefetchRaceData } from "@/server/ingest/race-data";

async function main() {
  const args = process.argv.slice(2);
  const year = Number(args.find((a) => /^\d{4}$/.test(a)));
  if (!year) {
    console.error("Kullanım: npm run import -- <yıl> [--refresh] [--no-openf1]");
    process.exit(1);
  }
  const started = Date.now();
  const summary = await importSeason(year, {
    refresh: args.includes("--refresh"),
    skipOpenF1: args.includes("--no-openf1"),
    log: (m) => console.log(m),
  });
  if (!args.includes("--no-openf1")) {
    console.log("Pit ve lastik verisi:");
    summary.warnings.push(...(await prefetchRaceData(year, (m) => console.log(m))));
  }
  const secs = ((Date.now() - started) / 1000).toFixed(1);
  console.log(
    `\n${year} tamam (${secs} sn): ${summary.meetings} yarış haftası, ${summary.sessions} seans, ` +
      `${summary.results} sonuç satırı, OpenF1 eşleşen hafta ${summary.openf1Meetings}.`,
  );
  console.log(`API isteği: ${stats.networkRequests} · önbellekten: ${stats.cacheHits}`);
  if (summary.warnings.length) console.log(`Uyarı: ${summary.warnings.length} (yukarıda "!" ile işaretli)`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
