/* The site's own poster component, mountable from a plain page: afis(element, circuit, plays). */
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { WILD } from "@/features/circuit-posters/art/wild";
import { palette } from "@/features/circuit-posters/art/palette";
import { Poster } from "@/features/circuit-posters/components/Poster";
import type { PosterCircuit, Theme } from "@/features/circuit-posters/types";
import { INTERLAGOS } from "./interlagos-temalari";
import { SENNA } from "./senna-temalari";
import { trackless } from "./sahneler";
import "@/features/circuit-posters/fonts.css";
import "@/features/circuit-posters/posters.css";

const THEMES = WILD as unknown as Record<string, Theme>;
const roots = new WeakMap<Element, ReturnType<typeof createRoot>>();
const none: Theme = {};
const IDEAS = { ...INTERLAGOS, ...SENNA };

Object.assign(window, {
  afis(el: Element, c: PosterCircuit, plays = true, idea?: keyof typeof IDEAS) {
    el.classList.add("poster");
    let r = roots.get(el);
    if (!r) roots.set(el, (r = createRoot(el)));
    flushSync(() => r.render(<Poster key={c.id} circuit={{ ...c, href: null }} theme={idea ? (IDEAS[idea] as unknown as Theme) : (THEMES[c.id] ?? none)} motion={plays} />));
  },
  /** The poster's scene without its track, see sahneler.js. */
  sahne(el: Element, c: PosterCircuit) {
    el.classList.add("poster");
    const th = THEMES[c.id] ?? none;
    let r = roots.get(el);
    if (!r) roots.set(el, (r = createRoot(el)));
    flushSync(() => r.render(<Poster key={`${c.id}-sahne`} circuit={{ ...c, href: null }} theme={trackless(c.id, th) as Theme} motion={false} />));
  },
  renk: (c: PosterCircuit) => palette(c, THEMES[c.id] ?? none),
});
