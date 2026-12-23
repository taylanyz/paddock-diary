/* eslint-disable @next/next/no-img-element -- local SVG flags and remote OpenF1 headshots */
"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { comma, diff, drawPoster } from "../art/engine";
import { palette } from "../art/palette";
import type { PosterCircuit, PosterElement, Theme } from "../types";

const STEP_HEIGHTS = [78, 52, 34];
/** Design px on a 396px card to container units. */
const cqw = (px: number) => `${px / 3.96}cqw`;

let fonts: Promise<unknown> | undefined;
/** Lettering inside the drawings needs its face loaded first; the browser would not fetch it for a canvas in time. */
const loadFonts = () =>
  (fonts ??= Promise.all(
    [...document.fonts]
      .filter((f) => /^"?([UT] |Barlow|DM Sans)/.test(f.family))
      .map((f) => f.load().catch(() => null)),
  ));

function raceDay(c: PosterCircuit) {
  return new Date(c.at).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    // A race that is still to come may be a year away.
    ...(c.top.length ? {} : { year: "numeric" }),
    timeZone: "Europe/Istanbul",
  });
}

const raceTime = (c: PosterCircuit) =>
  new Date(c.at).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });

function facts(c: PosterCircuit) {
  const relief = diff(c);
  return [
    c.km != null && `${comma(c.km, 3)} km`,
    relief ? `${comma(relief, 0)} m kot farkı` : c.corners.length > 0 && `${c.corners.length} viraj`,
  ]
    .filter(Boolean)
    .join(", ");
}

const html = (markup: string) => ({ dangerouslySetInnerHTML: { __html: markup } });

/** One circuit as a poster. The markup is real text; the picture behind it is drawn on a canvas. */
export function Poster({
  circuit: c,
  theme,
  motion,
  caption,
}: {
  circuit: PosterCircuit;
  theme: Theme;
  motion: boolean;
  caption?: ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { flag, ground, ink } = palette(c, theme);
  const finished = c.top.length === 3;

  useEffect(() => {
    const cv = canvas.current;
    const card = cv?.parentElement as PosterElement | null | undefined;
    if (!cv || !card) return;
    let near = false;
    let stale = true;
    let alive = true;
    card._draw = (t) => drawPoster(card, cv, c, theme, t);
    // Only cards close to the screen are drawn; the rest wait until they come near.
    const refresh = () => {
      stale = true;
      if (near) {
        stale = false;
        card._draw(0);
      }
    };
    const seen = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        if (near && stale) refresh();
      },
      { rootMargin: "600px" },
    );
    const sized = new ResizeObserver(refresh);
    seen.observe(card);
    sized.observe(card);
    void loadFonts().then(() => {
      if (!alive) return;
      card._l = {};
      refresh();
    });
    const unmount = theme.mount?.(card, c);
    return () => {
      alive = false;
      seen.disconnect();
      sized.disconnect();
      unmount?.();
      card._l = undefined;
    };
  }, [c, theme]);

  useEffect(() => {
    const card = canvas.current?.parentElement as PosterElement | null | undefined;
    if (!motion || !card) return;
    let frame = 0;
    let start = 0;
    const tick = (now: number) => {
      start ||= now;
      card._draw(((now - start) / 1000) * 24);
      frame = requestAnimationFrame(tick);
    };
    const go = () => {
      if (frame) return;
      start = 0;
      frame = requestAnimationFrame(tick);
    };
    const rest = () => {
      if (!frame) return;
      cancelAnimationFrame(frame);
      frame = 0;
      card._draw(0);
    };
    const on = ["pointerenter", "focus"];
    const off = ["pointerleave", "blur"];
    on.forEach((e) => card.addEventListener(e, go));
    off.forEach((e) => card.addEventListener(e, rest));
    return () => {
      rest();
      on.forEach((e) => card.removeEventListener(e, go));
      off.forEach((e) => card.removeEventListener(e, rest));
    };
  }, [motion, c, theme]);

  const step = (i: number) => {
    const t = c.top[i];
    return (
      <li key={i} className={finished ? "st" : "st pre"}>
        {finished && (
          <span className="pic" style={{ background: t.color }}>
            {t.photo && <img src={t.photo} alt="" />}
          </span>
        )}
        <i style={{ height: cqw(STEP_HEIGHTS[i]) }}>
          {finished ? (
            <>
              <span title={`${t.name}, ${t.team}`}>{t.code}</span>
              <span {...html(`${i + 1}${theme.suit?.[i] ?? ""}`)} />
            </>
          ) : (
            i + 1
          )}
        </i>
      </li>
    );
  };
  const podium = theme.podium?.(c, finished) ?? null;
  const pod = { className: "pod", "aria-label": finished ? "Podyum" : "Podyum yarıştan sonra belli olacak" };

  const children = (
    <>
      <canvas ref={canvas} aria-hidden />
      {flag && (
        <>
          <span className="flag">
            <img src={`/posters/flags/${flag}.svg`} alt={`${c.country} bayrağı`} />
          </span>
          <svg className="edge" viewBox="0 0 100 100" aria-hidden>
            <path d="M0 0L100 100" stroke={ink} strokeWidth="2.4" />
          </svg>
        </>
      )}
      <div className="head">
        <b>{raceDay(c)}</b>
        {theme.place ?? [...new Set([c.city, c.country])].filter(Boolean).join(", ")}
        {c.timeKnown && <strong>{raceTime(c)} TSİ</strong>}
        {c.isSample && <span>Örnek veri</span>}
      </div>
      <div className="body">
        {theme.title ? <h2 lang="en" {...html(theme.title)} /> : <h2 lang="en">{c.name}</h2>}
        {/* A countdown may tick over between server and browser. */}
        {theme.sub ? (
          <p className="sub" suppressHydrationWarning {...html(theme.sub(c))} />
        ) : (
          <p className="sub">{facts(c)}</p>
        )}
      </div>
      {podium ? <ol {...pod} {...html(podium)} /> : <ol {...pod}>{[1, 0, 2].map(step)}</ol>}
    </>
  );

  return (
    <li>
      {/* Theme buttons are added next to the card, not inside the link. */}
      <div className="relative">
        <Card
          href={c.href}
          className={`card ${theme.cls ?? ""}`}
          style={{ "--ground": ground, "--ink": ink } as CSSProperties}
        >
          {children}
        </Card>
      </div>
      {caption}
    </li>
  );
}

function Card({
  href,
  ...rest
}: {
  href: string | null;
  className: string;
  style: CSSProperties;
  children: ReactNode;
}) {
  return href ? <Link href={href} {...rest} /> : <article {...rest} />;
}
