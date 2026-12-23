"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { QuickResult } from "../quick-search";

const OPEN_EVENT = "paddock:open-search";

type Item = Omit<QuickResult, "kind"> & { kind: QuickResult["kind"] | "page" | "all" };

const GROUP_LABELS: Record<Item["kind"], string> = {
  page: "Sayfalar",
  driver: "Pilotlar",
  team: "Takımlar",
  week: "Yarış haftaları",
  circuit: "Pistler",
  note: "Notlarım",
  all: "Ayrıntılı arama",
};

const PAGES: Item[] = [
  { kind: "page", href: "/sezon", label: "Sezon", hint: "Takvim ve puan durumu" },
  { kind: "page", href: "/gunluk", label: "Günlüğüm", hint: "Notlar, puanlar, tahminler" },
  { kind: "page", href: "/pilotlar", label: "Pilotlar", hint: "Pilotlar ve takımlar" },
  { kind: "page", href: "/pist", label: "Pistler", hint: "Pist geçmişi ve haritalar" },
];

function SearchIcon() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="7" cy="7" r="4.5" />
      <path d="m10.5 10.5 3.5 3.5" strokeLinecap="round" />
    </svg>
  );
}

/** Button that opens the search box: small in the menu, wide on the home page. */
export function SearchTrigger({ wide = false }: { wide?: boolean }) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-keyshortcuts="Control+K Meta+K"
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
      className={`flex min-h-11 items-center gap-3 rounded-md border border-subtle text-muted transition-colors hover:border-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber ${
        wide ? "w-full bg-surface/70 px-4 text-[15px]" : "px-3 font-mono text-xs uppercase tracking-widest"
      }`}
    >
      <SearchIcon />
      <span className={wide ? "flex-1 text-left" : ""}>{wide ? "Pilot, takım, pist, yarış ya da not ara" : "Ara"}</span>
      <kbd aria-hidden className="rounded border border-subtle px-1.5 py-0.5 font-mono text-[10px] normal-case tracking-normal">
        Ctrl K
      </kbd>
    </button>
  );
}

/** The search dialog itself. Mounted once in the layout; opens with Ctrl+K or a trigger. */
export function QuickSearch() {
  const router = useRouter();
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const request = useRef<AbortController | null>(null);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<QuickResult[]>([]);
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [active, setActive] = useState(0);

  const query = q.trim();
  const items: Item[] =
    query.length < 2
      ? PAGES
      : [
          ...results,
          { kind: "all", href: `/arama?q=${encodeURIComponent(query)}`, label: `Notlarda “${query}” ara`, hint: "Filtrelerle" },
        ];

  const cancel = useCallback(() => {
    clearTimeout(timer.current);
    request.current?.abort();
  }, []);

  const open = useCallback(() => {
    const d = dialog.current;
    if (!d || d.open) return;
    cancel();
    setQ("");
    setResults([]);
    setState("idle");
    setActive(0);
    d.showModal();
  }, [cancel]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else open();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_EVENT, open);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_EVENT, open);
      cancel();
    };
  }, [open, cancel]);

  const change = (value: string) => {
    setQ(value);
    setActive(0);
    cancel();
    const next = value.trim();
    if (next.length < 2) {
      setResults([]);
      setState("idle");
      return;
    }
    setState("loading");
    timer.current = setTimeout(async () => {
      const ctrl = new AbortController();
      request.current = ctrl;
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(next)}`, { signal: ctrl.signal });
        const body = (await res.json()) as { ok: boolean; results?: QuickResult[] };
        if (ctrl.signal.aborted) return;
        setResults(body.results ?? []);
        setState(body.ok ? "ready" : "error");
      } catch {
        if (ctrl.signal.aborted) return;
        setResults([]);
        setState("error");
      }
    }, 150);
  };

  const go = (item: Item | undefined) => {
    if (!item) return;
    dialog.current?.close();
    const [path, hash] = item.href.split("#");
    // Same page: change the hash natively so the page's own hashchange handling runs.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- router.push fires no hashchange
    if (hash && path === window.location.pathname) window.location.assign(`#${hash}`);
    else router.push(item.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = (active + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      setActive(next);
      document.getElementById(`${id}-o${next}`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      // Results of an older query are still listed while loading.
      if (state !== "loading") go(items[active]);
    }
  };

  const groups: { kind: Item["kind"]; items: { item: Item; index: number }[] }[] = [];
  items.forEach((item, index) => {
    const last = groups[groups.length - 1];
    if (last?.kind === item.kind) last.items.push({ item, index });
    else groups.push({ kind: item.kind, items: [{ item, index }] });
  });

  return (
    <dialog
      ref={dialog}
      aria-label="Hızlı arama"
      onClose={cancel}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      className="mx-auto mt-[12vh] w-full max-w-2xl overflow-hidden rounded-xl border border-subtle bg-surface p-0 text-primary shadow-2xl backdrop:bg-black/70"
    >
      <div className="flex items-center gap-3 border-b border-subtle px-4 text-muted focus-within:border-amber">
        <SearchIcon />
        <input
          autoFocus
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-activedescendant={`${id}-o${active}`}
          aria-autocomplete="list"
          aria-label="Pilot, takım, pist, yarış ya da not ara"
          autoComplete="off"
          spellCheck={false}
          maxLength={100}
          value={q}
          onChange={(e) => change(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Pilot, takım, pist, yarış ya da not ara"
          className="min-h-14 flex-1 bg-transparent text-lg text-primary outline-none placeholder:text-muted"
        />
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          className="min-h-11 rounded-md px-2 font-mono text-[11px] uppercase tracking-widest hover:text-primary focus-visible:outline-2 focus-visible:outline-amber"
        >
          Kapat
        </button>
      </div>

      <p role="status" className={state === "idle" || (state === "ready" && results.length > 0) ? "sr-only" : "px-4 pt-3 text-sm text-muted"}>
        {state === "loading" && "Aranıyor…"}
        {state === "error" && "Arama yapılamadı. Tekrar yazmayı dene."}
        {state === "ready" && (results.length ? `${results.length} sonuç` : "Eşleşen pilot, takım, pist, yarış ya da not yok.")}
      </p>

      <div id={`${id}-list`} role="listbox" aria-label="Sonuçlar" className="max-h-[55vh] overflow-y-auto p-2">
        {groups.map((g) => (
          <div key={g.kind} role="group" aria-labelledby={`${id}-g-${g.kind}`} className="pb-1">
            <p id={`${id}-g-${g.kind}`} className="px-3 pb-1 pt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-teal">
              {GROUP_LABELS[g.kind]}
            </p>
            {g.items.map(({ item, index }) => (
              <div
                key={item.href}
                id={`${id}-o${index}`}
                role="option"
                aria-selected={index === active}
                onPointerMove={() => index !== active && setActive(index)}
                onClick={() => go(item)}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-transparent px-3 py-1.5 aria-selected:border-amber/60 aria-selected:bg-raised"
              >
                {item.color !== undefined && (
                  <span
                    aria-hidden
                    className="h-5 w-1 shrink-0 rounded-full"
                    style={{ background: item.color ? `#${item.color}` : "var(--text-muted)" }}
                  />
                )}
                <span
                  className={`min-w-0 flex-1 truncate ${item.kind === "note" ? "font-serif italic" : ""}`}
                  lang={["driver", "team", "week", "circuit"].includes(item.kind) ? "en" : undefined}
                >
                  {item.label}
                </span>
                <span className="max-w-[45%] shrink-0 truncate text-xs text-muted">{item.hint}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </dialog>
  );
}
