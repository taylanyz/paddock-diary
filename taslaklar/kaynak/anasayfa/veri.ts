/* Real data for the home page drafts. Holds personal notes, so the output is gitignored. */
import "dotenv/config";
import { writeFileSync } from "node:fs";
import { db } from "@/lib/db";
import { getHomeData } from "@/server/queries/home";
import { notePreview, SESSION_LABELS } from "@/server/queries/format";
import { getAnnouncedCalendar, getSeasonPosters } from "@/features/circuit-posters/server";

const hex = (c: string | null) => (c ? `#${c.replace(/^#/, "")}` : "#8a8f9a");
const short = (n: string) => n.replace(/\s*Grand Prix.*$/i, "");
async function photo(url: string | null) {
  if (!url) return null;
  try {
    const r = await fetch(url);
    if (!r.ok) return null;
    return `data:${r.headers.get("content-type")};base64,${Buffer.from(await r.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

async function main() {
  const d = await getHomeData();
  if (!d?.lastWeek) throw new Error("no season");
  const [cal, posters] = await Promise.all([getAnnouncedCalendar(d.year + 1), getSeasonPosters(d.year)]);
  const race = d.lastWeek.sessions.find((s) => s.type === "RACE")!;
  const drivers = await Promise.all(
    d.standings.drivers.slice(0, 10).map(async (x) => ({
      first: x.driver.firstName, last: x.driver.lastName, code: x.driver.code, team: x.team.name,
      color: hex(x.team.colorHex), points: x.points, wins: x.wins, photo: await photo(x.driver.headshotUrl),
    })),
  );
  const out = {
    year: d.year,
    next: cal.map((r) => ({ round: r.round, name: r.name, short: short(r.name), start: r.startDate, end: r.endDate, sprint: r.isSprint, poster: r.poster })),
    past: d.meetings.map((m) => {
      const p = posters.get(m.id)!;
      return {
        round: m.round, name: m.name, short: short(m.name), start: m.startDate, end: m.endDate, sprint: m.isSprintWeekend, score: m.score,
        winner: m.winner && { code: m.winner.driver.code, last: m.winner.driver.lastName, color: hex(m.winner.team.colorHex) },
        poster: { ...p, top: p.top.map((t) => ({ ...t, photo: null })) },
      };
    }),
    last: {
      name: d.lastWeek.name, round: d.lastWeek.round, score: d.lastWeek.rating?.score ?? null,
      dotw: d.lastWeek.rating?.driverOfTheWeek ? `${d.lastWeek.rating.driverOfTheWeek.firstName} ${d.lastWeek.rating.driverOfTheWeek.lastName}` : null,
      podium: race.results.filter((r) => r.position != null && r.position <= 3).map((r) => ({
        pos: r.position, last: r.driver.lastName, team: r.team.name, color: hex(r.team.colorHex), time: r.timeText,
      })),
    },
    drivers,
    teams: d.standings.teams.slice(0, 5).map((t) => ({ name: t.team.name, points: t.points, color: hex(t.team.colorHex) })),
    notes: d.recentNotes.map((n) => ({
      where: short(n.meeting.name), session: n.session ? SESSION_LABELS[n.session.type].long : "Hafta notu",
      date: n.updatedAt, text: notePreview(n.body, 180), drivers: n.drivers.map((x) => x.driver.lastName),
    })),
    mine: { rated: d.mySeason.rated, total: d.mySeason.totalRounds, avg: d.mySeason.avg, notes: d.mySeason.noteCount,
      best: d.mySeason.best && { name: short(d.mySeason.best.meeting.name), score: d.mySeason.best.score }, dotw: d.mySeason.topDotw },
  };
  writeFileSync("taslaklar/kaynak/anasayfa/veri.json", JSON.stringify(out));
  console.log("yarış", out.next.length, out.past.length, "foto", drivers.filter((x) => x.photo).length, "not", out.notes.length);
  await db.$disconnect();
}
void main();
