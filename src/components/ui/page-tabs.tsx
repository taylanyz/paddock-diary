"use client";

import { useCallback, useId, useRef, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";

export type PageTab = {
  /** URL hash (#<id>) that opens this tab. */
  id: string;
  label: string;
  content: ReactNode;
  /** Other hash prefixes that also open this tab, e.g. "seans-" for session links. */
  aliases?: string[];
  /** Paper tone for personal (diary) tabs. */
  tone?: "paper";
};

type PageTabsProps = {
  tabs: PageTab[];
  defaultTabId?: string;
  "aria-label": string;
  /** Extra content at the right end of the sticky bar. */
  aside?: ReactNode;
};

function subscribe(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}
const getHash = () => window.location.hash.slice(1);
const getServerHash = () => "";

/**
 * Top-level page tabs in a sticky bar (track page design: underline on the
 * active item). WAI-ARIA tabs; the selected tab lives in the URL hash so it
 * can be linked and survives a reload.
 */
export function PageTabs({ tabs, defaultTabId, "aria-label": ariaLabel, aside }: PageTabsProps) {
  const baseId = useId();
  const hash = useSyncExternalStore(subscribe, getHash, getServerHash);
  const selectedId =
    tabs.find((t) => t.id === hash || t.aliases?.some((a) => hash.startsWith(a)))?.id ??
    tabs.find((t) => t.id === defaultTabId)?.id ??
    tabs[0]?.id;
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = useCallback((id: string) => {
    const url = new URL(window.location.href);
    url.hash = id;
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
    <>
      <div className="sticky top-14 z-20 border-b border-subtle bg-bg/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-6">
          <div role="tablist" aria-label={ariaLabel} className="flex gap-1 overflow-x-auto">
            {tabs.map((tab, i) => {
              const selected = tab.id === selectedId;
              const paper = tab.tone === "paper";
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
                  className={`relative flex min-h-12 items-center whitespace-nowrap px-4 text-[15px] transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber ${
                    selected ? "font-bold text-primary" : paper ? "text-[#C9A86A] hover:text-paper" : "text-muted hover:text-primary"
                  }`}
                >
                  {tab.label}
                  {selected && <span aria-hidden className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-red" />}
                </button>
              );
            })}
          </div>
          {aside}
        </div>
      </div>

      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${baseId}-panel-${tab.id}`}
          aria-labelledby={`${baseId}-tab-${tab.id}`}
          hidden={tab.id !== selectedId}
          tabIndex={0}
          className="mx-auto w-full max-w-7xl px-6 pt-10 focus-visible:outline-none"
        >
          {tab.content}
        </div>
      ))}
    </>
  );
}
