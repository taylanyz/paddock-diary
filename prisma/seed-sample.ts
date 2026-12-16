/**
 * Sample ("örnek") data set for UI work until the real importer (WP-1) lands.
 *
 * Everything here is deliberately fictional so it can never be mistaken for
 * real results: drivers and teams are named "Örnek …", every id starts with
 * `sample`, and the UI shows an "ÖRNEK VERİ" badge for any record whose id
 * has that prefix (see src/server/queries/sample.ts).
 *
 * Circuit facts kept real only where CLAUDE.md lists them (Bahrain: first GP
 * 2004, 5.412 km). Dates and rounds are placeholders.
 *
 * Run:   npx tsx prisma/seed-sample.ts          (adds / refreshes sample rows)
 *        npx tsx prisma/seed-sample.ts --clear  (removes all sample rows)
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, SessionType } from "../src/generated/prisma/client";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const YEAR = 2026;

const TEAMS = [
  { id: "sample_team_a", name: "Örnek Takım A", colorHex: "E8402F" },
  { id: "sample_team_b", name: "Örnek Takım B", colorHex: "3671C6" },
  { id: "sample_team_c", name: "Örnek Takım C", colorHex: "27F4D2" },
  { id: "sample_team_d", name: "Örnek Takım D", colorHex: "FF8000" },
  { id: "sample_team_e", name: "Örnek Takım E", colorHex: "52E252" },
];

// 10 fictional drivers, two per team.
const DRIVERS = Array.from({ length: 10 }, (_, i) => {
  const letter = String.fromCharCode(65 + i); // A..J
  return {
    id: `sample_driver_${letter.toLowerCase()}`,
    code: `PL${letter}`,
    permanentNo: 10 + i * 7,
    firstName: "Örnek",
    lastName: `Pilot ${letter}`,
    nationality: null,
    headshotUrl: null,
    teamId: TEAMS[Math.floor(i / 2)].id,
  };
});

const CIRCUITS = [
  { id: "sample_bahrain", name: "Bahreyn Uluslararası Pisti", locality: "Sakhir", country: "Bahreyn", lengthKm: 5.412, firstGpYear: 2004 },
  { id: "sample_jeddah", name: "Cidde Korniş Pisti", locality: "Cidde", country: "Suudi Arabistan", lengthKm: null, firstGpYear: null },
  { id: "sample_melbourne", name: "Albert Park Pisti", locality: "Melbourne", country: "Avustralya", lengthKm: null, firstGpYear: null },
  { id: "sample_shanghai", name: "Şanghay Uluslararası Pisti", locality: "Şanghay", country: "Çin", lengthKm: null, firstGpYear: null },
  { id: "sample_suzuka", name: "Suzuka Pisti", locality: "Suzuka", country: "Japonya", lengthKm: null, firstGpYear: null },
  { id: "sample_miami", name: "Miami Uluslararası Otodromu", locality: "Miami", country: "ABD", lengthKm: null, firstGpYear: null },
];

const MEETINGS = [
  { round: 1, name: "Avustralya Grand Prix", circuitId: "sample_melbourne", start: "2026-03-06", sprint: false },
  { round: 2, name: "Çin Grand Prix", circuitId: "sample_shanghai", start: "2026-03-13", sprint: true },
  { round: 3, name: "Japonya Grand Prix", circuitId: "sample_suzuka", start: "2026-03-27", sprint: false },
  { round: 4, name: "Bahreyn Grand Prix", circuitId: "sample_bahrain", start: "2026-04-10", sprint: false },
  { round: 5, name: "Suudi Arabistan Grand Prix", circuitId: "sample_jeddah", start: "2026-04-17", sprint: false },
  { round: 6, name: "Miami Grand Prix", circuitId: "sample_miami", start: "2026-05-01", sprint: true },
];

const NORMAL: SessionType[] = ["FP1", "FP2", "FP3", "QUALIFYING", "RACE"];
const SPRINT: SessionType[] = ["FP1", "SPRINT_QUALIFYING", "SPRINT", "QUALIFYING", "RACE"];
// Day offset from the meeting's start date (Friday) and local hour.
const SCHEDULE: Record<SessionType, [number, number]> = {
  FP1: [0, 11],
  FP2: [0, 15],
  FP3: [1, 11],
  SPRINT_QUALIFYING: [0, 15],
  SPRINT: [1, 11],
  QUALIFYING: [1, 15],
  RACE: [2, 15],
};

// Small deterministic PRNG so the sample set is identical on every run.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

function shuffled<T>(items: T[], rand: () => number) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const RACE_POINTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
const SPRINT_POINTS = [8, 7, 6, 5, 4, 3, 2, 1];

function fmtGap(ms: number) {
  return `+${(ms / 1000).toFixed(3)}`;
}

function fmtRaceTime(ms: number) {
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = ((ms % 60_000) / 1000).toFixed(3).padStart(6, "0");
  return `${h}:${String(m).padStart(2, "0")}:${s}`;
}

function buildResults(type: SessionType, seed: number) {
  const rand = rng(seed);
  const order = shuffled(DRIVERS, rand);
  const baseLap = 88_000 + Math.floor(rand() * 8_000); // ~1:28–1:36
  let gap = 0;

  return order.map((d, i) => {
    gap += i === 0 ? 0 : 60 + Math.floor(rand() * 400);
    const lapMs = baseLap + gap;
    const common = { driverId: d.id, teamId: d.teamId, position: i + 1 };

    if (type === "QUALIFYING" || type === "SPRINT_QUALIFYING") {
      // Fictional 10-car grid: everyone sets Q1, top 8 Q2, top 5 Q3.
      return {
        ...common,
        q1Ms: lapMs + 700 + Math.floor(rand() * 300),
        q2Ms: i < 8 ? lapMs + 300 + Math.floor(rand() * 200) : null,
        q3Ms: i < 5 ? lapMs : null,
        bestLapMs: lapMs,
      };
    }

    if (type === "RACE" || type === "SPRINT") {
      const isSprint = type === "SPRINT";
      const totalLaps = isSprint ? 19 : 57;
      const dnf = !isSprint && i === order.length - 1;
      const raceMs = totalLaps * (baseLap + 3_000) + gap * 12;
      const points = isSprint ? SPRINT_POINTS[i] ?? 0 : RACE_POINTS[i] ?? 0;
      return {
        ...common,
        position: dnf ? null : i + 1,
        grid: 1 + Math.floor(rand() * DRIVERS.length),
        status: dnf ? "Kaza" : "Bitirdi",
        points: dnf ? 0 : points,
        laps: dnf ? 31 : totalLaps,
        timeText: dnf ? null : i === 0 ? fmtRaceTime(raceMs) : fmtGap(gap * 12),
        bestLapMs: lapMs + 2_000 + Math.floor(rand() * 900),
      };
    }

    // Practice: best lap + lap count.
    return {
      ...common,
      bestLapMs: lapMs + 500,
      laps: 18 + Math.floor(rand() * 14),
    };
  });
}

async function clear() {
  await db.meeting.deleteMany({ where: { id: { startsWith: "sample" } } });
  await db.sessionResult.deleteMany({ where: { driverId: { startsWith: "sample" } } });
  await db.driver.deleteMany({ where: { id: { startsWith: "sample" } } });
  await db.team.deleteMany({ where: { id: { startsWith: "sample" } } });
  await db.circuit.deleteMany({ where: { id: { startsWith: "sample" } } });
}

async function seed() {
  await db.season.upsert({ where: { year: YEAR }, update: {}, create: { year: YEAR } });

  for (const t of TEAMS) {
    await db.team.upsert({ where: { id: t.id }, update: t, create: t });
  }
  for (const { teamId, ...d } of DRIVERS) {
    void teamId; // team membership lives on SessionResult
    await db.driver.upsert({ where: { id: d.id }, update: d, create: d });
  }
  for (const c of CIRCUITS) {
    await db.circuit.upsert({ where: { id: c.id }, update: c, create: c });
  }

  for (const m of MEETINGS) {
    const id = `sample_${YEAR}_${m.round}`;
    const start = new Date(`${m.start}T00:00:00Z`);
    const end = new Date(start.getTime() + 2 * 86_400_000);
    const data = {
      seasonYear: YEAR,
      round: m.round,
      name: m.name,
      circuitId: m.circuitId,
      startDate: start,
      endDate: end,
      isSprintWeekend: m.sprint,
    };
    await db.meeting.upsert({ where: { id }, update: data, create: { id, ...data } });

    const types = m.sprint ? SPRINT : NORMAL;
    for (const [idx, type] of types.entries()) {
      const sessionId = `${id}_${type.toLowerCase()}`;
      const [day, hour] = SCHEDULE[type];
      const startsAt = new Date(start.getTime() + day * 86_400_000 + hour * 3_600_000);
      await db.session.upsert({
        where: { id: sessionId },
        update: { startsAt },
        create: { id: sessionId, meetingId: id, type, startsAt },
      });

      await db.sessionResult.deleteMany({ where: { sessionId } });
      await db.sessionResult.createMany({
        data: buildResults(type, m.round * 100 + idx).map((r) => ({ ...r, sessionId })),
      });
    }
  }
}

async function main() {
  if (process.argv.includes("--clear")) {
    await clear();
    console.log("Örnek veri silindi.");
  } else {
    await seed();
    console.log(`Örnek veri yüklendi: ${MEETINGS.length} yarış haftası, ${DRIVERS.length} pilot.`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
