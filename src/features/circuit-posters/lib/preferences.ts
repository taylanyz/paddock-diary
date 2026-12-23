import { useSyncExternalStore } from "react";

/** Small per-browser choices, kept in localStorage and shared by every reader on the page. */
const listeners = new Set<() => void>();

function subscribe(fn: () => void) {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", fn);
  };
}

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // storage blocked
  }
}

/** The stored value, null on the server and until something has been chosen. */
export function usePreference(key: string) {
  const value = useSyncExternalStore(subscribe, () => read(key), () => null);
  const set = (next: string) => {
    try {
      localStorage.setItem(key, next);
    } catch {
      return;
    }
    listeners.forEach((fn) => fn());
  };
  return [value, set] as const;
}

const REDUCED = "(prefers-reduced-motion: reduce)";

export function useReducedMotion() {
  return useSyncExternalStore(
    (fn) => {
      const q = matchMedia(REDUCED);
      q.addEventListener("change", fn);
      return () => q.removeEventListener("change", fn);
    },
    () => matchMedia(REDUCED).matches,
    () => true,
  );
}
