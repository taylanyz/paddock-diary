"use client";

import { PLAIN } from "../art/plain";
import type { Theme } from "../types";
import { PosterWall, type PosterItem } from "./PosterWall";

const THEMES = PLAIN as unknown as Record<string, Theme>;

/** 2026 look: the basic poster, and on some circuits the rings turn into an object from the place. */
export function PlainPosterWall({ items }: { items: PosterItem[] }) {
  return <PosterWall items={items} themes={THEMES} />;
}
