"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export type NavItem = { id: string; label: string };

/**
 * Sticky section menu (§4.3 Gezinme), under the site header (h-14). Plain
 * anchor links; the current section is marked with aria-current.
 */
export function SectionNav({
  items,
  weekLink,
}: {
  items: NavItem[];
  weekLink: { href: string; label: string } | null;
}) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-120px 0px -60% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav aria-label="Pist sayfası bölümleri" className="sticky top-14 z-20 border-b border-subtle bg-bg/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-6">
        <ul className="flex items-center gap-1 overflow-x-auto font-mono text-xs uppercase tracking-widest">
          {items.map((i) => (
            <li key={i.id}>
              <a
                href={`#${i.id}`}
                aria-current={active === i.id ? "location" : undefined}
                className={`flex min-h-11 items-center whitespace-nowrap border-b-2 px-3 ${
                  active === i.id ? "border-amber text-primary" : "border-transparent text-muted hover:text-primary"
                }`}
              >
                {i.label}
              </a>
            </li>
          ))}
        </ul>
        {weekLink && (
          <Link
            href={weekLink.href}
            className="flex min-h-11 shrink-0 items-center gap-2 font-mono text-xs uppercase tracking-widest text-red hover:text-primary"
          >
            {weekLink.label} <span aria-hidden>→</span>
          </Link>
        )}
      </div>
    </nav>
  );
}
