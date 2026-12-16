"use client";

import { useCallback, useId, useRef, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";

export type SessionTab = {
  /** Used in the URL hash (#seans-<id>) so a tab can be linked. */
  id: string;
  label: string;
  sublabel?: string;
  content: ReactNode;
};

type SessionTabsProps = {
  tabs: SessionTab[];
  defaultTabId?: string;
  "aria-label": string;
};

const HASH_PREFIX = "#seans-";

function subscribe(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}
const getHash = () => window.location.hash;
const getServerHash = () => "";

/**
 * Session tabs (FP1…Race) — WAI-ARIA tabs pattern with arrow-key navigation.
 * Panels are server-rendered and passed in; this only switches visibility.
 */
export function SessionTabs({ tabs, defaultTabId, "aria-label": ariaLabel }: SessionTabsProps) {
  const baseId = useId();
  const hash = useSyncExternalStore(subscribe, getHash, getServerHash);
  const fromHash = hash.startsWith(HASH_PREFIX) ? hash.slice(HASH_PREFIX.length) : null;
  const selectedId =
    tabs.find((t) => t.id === fromHash)?.id ?? tabs.find((t) => t.id === defaultTabId)?.id ?? tabs[0]?.id;

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = useCallback((id: string) => {
    const url = new URL(window.location.href);
    url.hash = `${HASH_PREFIX.slice(1)}${id}`;
    window.history.replaceState(window.history.state, "", url);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = -1;
    if (e.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    if (next < 0) return;
    e.preventDefault();
    select(tabs[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex gap-1 overflow-x-auto rounded-lg border border-subtle bg-surface p-1"
      >
        {tabs.map((tab, i) => {
          const selected = tab.id === selectedId;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${tab.id}`}
              aria-controls={`${baseId}-panel-${tab.id}`}
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(tab.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`flex min-h-11 min-w-24 flex-1 flex-col items-center justify-center rounded-md px-3 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-amber ${
                selected ? "bg-raised text-primary shadow-[inset_0_-2px_0_var(--accent-amber)]" : "text-muted hover:text-primary"
              }`}
            >
              <span className="font-display text-[17px] font-bold uppercase tracking-wide">{tab.label}</span>
              {tab.sublabel && <span className="font-mono text-[10px] uppercase tracking-widest opacity-80">{tab.sublabel}</span>}
            </button>
          );
        })}
      </div>

      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${baseId}-panel-${tab.id}`}
          aria-labelledby={`${baseId}-tab-${tab.id}`}
          hidden={tab.id !== selectedId}
          tabIndex={0}
          className="pt-6 focus-visible:outline-none"
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
