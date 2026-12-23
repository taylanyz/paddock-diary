import outlines from "./new-circuit-outlines.json";

type Outline = { rot: number; pts: [number, number, number][]; corners: [number, number, number][] };

/**
 * Circuits on the 2027 calendar that have no row in our database yet, by
 * OpenF1 circuit_key. Names and coordinates: Jolpica; outlines and corners:
 * MultiViewer (no height data); lengths: formula1.com/en/racing/2027/<race>
 * (Bahrain: CLAUDE.md §4.3), read 23 Dec 2026.
 */
export const NEW_CIRCUITS: Record<
  number,
  { id: string; name: string; city: string; country: string; km: number; lat: number; lng: number }
> = {
  63: {
    id: "bahrain",
    name: "Bahrain International Circuit",
    city: "Sakhir",
    country: "Bahrain",
    km: 5.412,
    lat: 26.0325,
    lng: 50.5106,
  },
  149: {
    id: "jeddah",
    name: "Jeddah Corniche Circuit",
    city: "Jeddah",
    country: "Saudi Arabia",
    km: 6.175,
    lat: 21.6319,
    lng: 39.1044,
  },
  147: {
    id: "portimao",
    name: "Autódromo Internacional do Algarve",
    city: "Portimão",
    country: "Portugal",
    km: 4.653,
    lat: 37.227,
    lng: -8.6267,
  },
  59: {
    id: "istanbul",
    name: "İstanbul Park",
    city: "İstanbul",
    country: "Turkey",
    km: 5.338,
    lat: 40.9517,
    lng: 29.405,
  },
};

export const newCircuitOutline = (id: string) => (outlines as unknown as Record<string, Outline>)[id];
