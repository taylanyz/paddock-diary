import type { PosterCircuit, Theme } from "../types";

/** Flag code (public/posters/flags), ground, ring and lettering per country, keyed by Jolpica's country names. */
const COUNTRIES: Record<string, [flag: string, ground: string, ring: string, ink: string]> = {
  Australia: ["au", "#012169", "#e4002b", "#fff"],
  China: ["cn", "#ee1c25", "#ffde00", "#fff"],
  Japan: ["jp", "#f7f4ee", "#bc002d", "#1a1013"],
  USA: ["us", "#0a3161", "#b31942", "#fff"],
  Canada: ["ca", "#d80621", "#fff", "#fff"],
  Monaco: ["mc", "#f6f2ea", "#ce1126", "#1a1013"],
  Spain: ["es", "#f1bf00", "#aa151b", "#2a0a0c"],
  Austria: ["at", "#c8102e", "#fff", "#fff"],
  UK: ["gb", "#012169", "#c8102e", "#fff"],
  Belgium: ["be", "#15130f", "#fdda24", "#fff"],
  Hungary: ["hu", "#2f6b43", "#fff", "#fff"],
  Netherlands: ["nl", "#1e4785", "#ae1c28", "#fff"],
  Italy: ["it", "#007a3d", "#fff", "#fff"],
  Azerbaijan: ["az", "#0082a8", "#ef3340", "#fff"],
  Malaysia: ["my", "#010066", "#ffcc00", "#fff"],
  Singapore: ["sg", "#d6202f", "#fff", "#fff"],
  Mexico: ["mx", "#006341", "#c8102e", "#fff"],
  Brazil: ["br", "#ffdf00", "#009c3b", "#08251a"],
  Qatar: ["qa", "#8a1538", "#fff", "#fff"],
  Turkey: ["tr", "#c8102e", "#fff", "#fff"],
  Portugal: ["pt", "#00553a", "#da291c", "#fff"],
  Bahrain: ["bh", "#b80f24", "#fff", "#fff"],
  "Saudi Arabia": ["sa", "#0b5a30", "#fff", "#fff"],
  UAE: ["ae", "#00632a", "#fff", "#fff"],
};

const FALLBACK: [null, string, string, string] = [null, "#15171c", "#2a2e37", "#fff"];

export function palette(c: PosterCircuit, theme: Theme) {
  const [flag, ground, ring, ink] = COUNTRIES[c.country ?? ""] ?? FALLBACK;
  return { flag, ground: theme.ground ?? ground, ring: theme.r1 ?? ring, ink: theme.ink ?? ink };
}
