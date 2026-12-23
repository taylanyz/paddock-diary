"use client";

import { WILD } from "../art/wild";
import type { Theme } from "../types";
import { PosterWall, type PosterItem } from "./PosterWall";

const THEMES = WILD as unknown as Record<string, Theme>;

/** 2027 look: the track itself turns into something from the place. Circuits without a drawing yet get the basic poster. */
export function WildPosterWall({ items }: { items: PosterItem[] }) {
  return <PosterWall items={items} themes={THEMES} />;
}
