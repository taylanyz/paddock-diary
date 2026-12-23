/**
 * Bir sezonun afiş verisini (pist çizimi, start saati, podyum, fotoğraflar) JSON'a yazar.
 *   npx tsx taslaklar/kaynak/veri-cikar.ts 2026 taslaklar/kaynak/veri-2026.json
 */
import "dotenv/config";
import { writeFileSync } from "node:fs";
import { db } from "@/lib/db";

/** MultiViewer has no 2026 map for these, so the angle comes from comparing with the official track map. */
const ROTATION: Record<string, number> = { madring: 270 };

async function main() {
  const [year, out] = [Number(process.argv[2]), process.argv[3]];
  const old = new Map<string, number | null>();
  const { getCircuitList } = await import("@/features/circuit/server");
  for (const c of await getCircuitList()) old.set(c.id, c.raceCount);

  const meetings = await db.meeting.findMany({
    where: { seasonYear: year },
    orderBy: { round: "asc" },
    include: {
      circuit: true,
      sessions: {
        where: { type: "RACE" },
        include: {
          results: { where: { position: { lte: 3 } }, orderBy: { position: "asc" }, include: { driver: true, team: true } },
        },
      },
    },
  });
  const heads = new Map<string, string>();
  const circuits = meetings.flatMap((m) => {
    const c = m.circuit;
    const race = m.sessions[0];
    const o = c.trackOutline as { points: number[][]; rotation: number; corners?: { number: number; letter: string; x: number; y: number }[] } | null;
    if (!o || !race?.startsAt) {
      console.warn(`! atlandı: ${m.name} (${!o ? "pist çizimi" : "start saati"} yok)`);
      return [];
    }
    for (const r of race.results) if (r.driver.headshotUrl) heads.set(r.driver.id, r.driver.headshotUrl);
    return [
      {
        id: c.id, name: c.name, city: c.locality, country: c.country, races: old.get(c.id) ?? null, km: c.lengthKm,
        lat: c.lat, lng: c.lng, round: m.round, gp: m.name, end: m.endDate ?? m.startDate, at: race.startsAt,
        top: race.results.map((r) => ({ id: r.driver.id, code: r.driver.code, name: r.driver.lastName, team: r.team.name, color: r.team.colorHex })),
        rot: ROTATION[c.id] ?? o.rotation, pts: o.points.map((p) => p.map(Math.round)),
        corners: (o.corners ?? []).filter((q) => !q.letter).map((q) => [q.number, Math.round(q.x), Math.round(q.y)]),
      },
    ];
  });
  const photos: Record<string, string> = {};
  for (const [id, url] of heads) {
    const res = await fetch(url);
    if (res.ok) photos[id] = `data:${res.headers.get("content-type")};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
  }
  writeFileSync(out, JSON.stringify({ circuits, photos }));
  console.log(`${circuits.length} afiş, ${Object.keys(photos).length} fotoğraf → ${out}`);
}

main().finally(() => db.$disconnect());
