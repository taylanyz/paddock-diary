"use client";

import { useSyncExternalStore } from "react";

/*
 * One audio player for every team radio clip on the page (replay list and
 * note cards), so two clips never play over each other.
 */
let audio: HTMLAudioElement | null = null;
let playingUrl: string | null = null;
const listeners = new Set<() => void>();

function setPlaying(url: string | null) {
  playingUrl = url;
  listeners.forEach((l) => l());
}

function player(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio();
    audio.preload = "none";
    audio.addEventListener("ended", () => setPlaying(null));
    audio.addEventListener("error", () => setPlaying(null));
  }
  return audio;
}

/** Start `url` (stopping whatever plays). */
export function playRadio(url: string) {
  const a = player();
  a.src = url;
  setPlaying(url);
  a.play().catch(() => setPlaying(null));
}

/** Stop playback; with `url`, only if that clip is the one playing. */
export function stopRadio(url?: string) {
  if (url && playingUrl !== url) return;
  audio?.pause();
  setPlaying(null);
}

/** Play `url`, or stop it if it is already playing. */
export function toggleRadio(url: string) {
  if (playingUrl === url) stopRadio();
  else playRadio(url);
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** URL of the clip playing now, or null. */
export function usePlayingRadio(): string | null {
  return useSyncExternalStore(subscribe, () => playingUrl, () => null);
}
