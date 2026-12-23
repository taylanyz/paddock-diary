"use client";

import type { ReactNode } from "react";
import { usePreference, useReducedMotion } from "../lib/preferences";
import type { PosterCircuit, Theme } from "../types";
import { Poster } from "./Poster";
import "../fonts.css";
import "../posters.css";

export type PosterItem = { circuit: PosterCircuit; caption?: ReactNode };

const NONE: Theme = {};

/** Posters in calendar order. Hovering a card plays it; that choice is remembered. */
export function PosterWall({ items, themes }: { items: PosterItem[]; themes: Record<string, Theme> }) {
  const [stored, setMotion] = usePreference("poster-motion");
  const reduced = useReducedMotion();
  const motion = stored ? stored === "on" : !reduced;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setMotion(motion ? "off" : "on")}
          className="min-h-11 rounded-full border border-subtle px-4 text-sm font-medium transition-colors hover:border-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
        >
          {motion ? "Hareketi kapat" : "Hareketi aç"}
        </button>
      </div>
      <ol className="poster grid grid-cols-1 gap-x-[22px] gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(({ circuit, caption }) => (
          <Poster
            key={circuit.round}
            circuit={circuit}
            theme={themes[circuit.id] ?? NONE}
            motion={motion}
            caption={caption}
          />
        ))}
      </ol>
    </div>
  );
}
