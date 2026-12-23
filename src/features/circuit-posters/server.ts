import { cacheLife } from "next/cache";
import type { Circuit } from "@/generated/prisma/client";
import { isTrackOutline } from "@/features/track-map";
import { db } from "@/lib/db";
import { openf1 } from "@/server/ingest/openf1";
import { isSampleId } from "@/server/queries/sample";
import { NEW_CIRCUITS, newCircuitOutline } from "./data/new-circuits";
import type { PosterCircuit } from "./types";

type Place = Pick<PosterCircuit, "id" | "name" | "city" | "country" | "km" | "lat" | "lng" | "rot" | "pts" | "corners">;

/** The circuit half of a poster. Falls back to the bundled outline while ours has not been drawn yet. */
function placeOf(c: Circuit): Place {
  const outline = isTrackOutline(c.trackOutline) ? c.trackOutline : null;
  return {
    id: c.id,
    name: c.name,
    city: c.locality,
    country: c.country,
    km: c.lengthKm,
    lat: c.lat ?? 0,
    lng: c.lng ?? 0,
    ...(outline
      ? {
          rot: outline.rotation,
          pts: outline.points.map(([x, y, z]) => [Math.round(x), Math.round(y), Math.round(z)]),
          corners: outline.corners.filter((q) => !q.letter).map((q) => [q.number, Math.round(q.x), Math.round(q.y)]),
        }
      : (newCircuitOutline(c.id) ?? { rot: 0, pts: [], corners: [] })),
  };
}

/** Posters of an imported season by meeting id, linking to the race week pages. */
export async function getSeasonPosters(year: number): Promise<Map<string, PosterCircuit>> {
  const meetings = await db.meeting.findMany({
    where: { seasonYear: year },
    include: {
      circuit: true,
      sessions: {
        where: { type: "RACE" },
        include: {
          results: {
            where: { position: { lte: 3 } },
            orderBy: { position: "asc" },
            include: { driver: true, team: true },
          },
        },
      },
    },
  });
  return new Map(
    meetings.map((m) => {
      const race = m.sessions.at(0);
      const poster: PosterCircuit = {
        ...placeOf(m.circuit),
        href: `/sezon/${year}/${m.round}`,
        round: m.round,
        at: (race?.startsAt ?? m.endDate ?? m.startDate).toISOString(),
        timeKnown: race?.startsAt != null,
        isSample: isSampleId(m.id),
        top: (race?.results ?? []).map((r) => ({
          code: r.driver.code ?? r.driver.lastName.slice(0, 3).toUpperCase(),
          name: r.driver.lastName,
          team: r.team.name,
          color: r.team.colorHex ? `#${r.team.colorHex.replace(/^#/, "")}` : "#2a2e37",
          photo: r.driver.headshotUrl,
        })),
      };
      return [m.id, poster];
    }),
  );
}

export type AnnouncedRace = {
  round: number;
  name: string;
  /** ISO dates */
  startDate: string;
  endDate: string | null;
  isSprint: boolean;
  poster: PosterCircuit;
};

/**
 * Calendar of a season that is not imported yet, from OpenF1 (Jolpica
 * publishes a new season later). Empty when there is none or OpenF1 cannot be
 * reached. Cards link to the circuit page, there is no race week page yet.
 */
export async function getAnnouncedCalendar(year: number): Promise<AnnouncedRace[]> {
  try {
    return await loadAnnouncedCalendar(year);
  } catch (err) {
    console.error(`announced calendar ${year}`, err);
    return [];
  }
}

async function loadAnnouncedCalendar(year: number): Promise<AnnouncedRace[]> {
  "use cache";
  cacheLife("days");

  const [meetings, sessions, circuits] = await Promise.all([
    openf1.meetings(year, { store: false }),
    openf1.sessions(year, { store: false }),
    db.circuit.findMany(),
  ]);
  return meetings
    .filter((m) => !m.is_cancelled && !/test/i.test(m.meeting_name))
    .sort((a, b) => Date.parse(a.date_start) - Date.parse(b.date_start))
    .map((m, i) => {
      const own = sessions.filter((s) => s.meeting_key === m.meeting_key && !s.is_cancelled);
      const race = own.find((s) => s.session_name === "Race");
      const known = circuits.find((c) => c.openf1CircuitKey === m.circuit_key);
      const fresh = NEW_CIRCUITS[m.circuit_key];
      const place: Place = known
        ? placeOf(known)
        : fresh
          ? { ...fresh, ...newCircuitOutline(fresh.id) }
          : {
              id: `openf1-${m.circuit_key}`,
              name: m.circuit_short_name ?? m.meeting_name,
              city: m.location ?? null,
              country: m.country_name ?? null,
              km: null,
              lat: 0,
              lng: 0,
              rot: 0,
              pts: [],
              corners: [],
            };
      return {
        round: i + 1,
        name: m.meeting_name,
        startDate: new Date(m.date_start).toISOString(),
        endDate: m.date_end ? new Date(m.date_end).toISOString() : null,
        isSprint: own.some((s) => s.session_name === "Sprint"),
        poster: {
          ...place,
          href: known ? `/pist/${known.id}` : null,
          round: i + 1,
          at: new Date(race?.date_start ?? m.date_end ?? m.date_start).toISOString(),
          timeKnown: race != null,
          isSample: false,
          top: [],
        },
      };
    });
}
