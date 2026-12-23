/* The site's own poster component, mountable from a plain page: afis(element, circuit, plays). */
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { WILD } from "@/features/circuit-posters/art/wild";
import { palette } from "@/features/circuit-posters/art/palette";
import { Poster } from "@/features/circuit-posters/components/Poster";
import type { PosterCircuit, Theme } from "@/features/circuit-posters/types";
import "@/features/circuit-posters/fonts.css";
import "@/features/circuit-posters/posters.css";

const THEMES = WILD as unknown as Record<string, Theme>;
const roots = new WeakMap<Element, ReturnType<typeof createRoot>>();
const none: Theme = {};

Object.assign(window, {
  afis(el: Element, c: PosterCircuit, plays = true) {
    el.classList.add("poster");
    let r = roots.get(el);
    if (!r) roots.set(el, (r = createRoot(el)));
    flushSync(() => r.render(<Poster key={c.id} circuit={{ ...c, href: null }} theme={THEMES[c.id] ?? none} motion={plays} />));
  },
  /** The poster's scene without its track: the track's box is moved far off the canvas, the figures stay. */
  sahne(el: Element, c: PosterCircuit) {
    el.classList.add("poster");
    const th = THEMES[c.id] ?? none;
    const [x, y, w, h] = th.box ?? [0.1, 0.2, 0.8, 0.32];
    let r = roots.get(el);
    if (!r) roots.set(el, (r = createRoot(el)));
    flushSync(() => r.render(<Poster key={`${c.id}-sahne`} circuit={{ ...c, href: null }} theme={{ ...th, box: [x - 20, y, w, h] }} motion={false} />));
  },
  renk: (c: PosterCircuit) => palette(c, THEMES[c.id] ?? none),
});
