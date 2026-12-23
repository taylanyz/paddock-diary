"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/sezon", label: "Sezon", sections: ["sezon"] },
  { href: "/gunluk", label: "Günlüğüm", sections: ["gunluk", "arama"] },
  { href: "/pilotlar", label: "Pilotlar", sections: ["pilotlar", "pilot", "takim"] },
  { href: "/pist", label: "Pistler", sections: ["pist"] },
];

export function NavLinks() {
  return <NavList section={usePathname().split("/")[1]} />;
}

/** `section` = first path segment; the matching link is marked as current. */
export function NavList({ section }: { section?: string }) {
  return (
    <ul className="flex items-center gap-1 font-mono text-xs uppercase tracking-widest">
      {LINKS.map((l) => {
        const current = section !== undefined && l.sections.includes(section);
        return (
          <li key={l.href}>
            <Link
              href={l.href}
              aria-current={current ? "true" : undefined}
              className={`flex min-h-11 items-center border-b-2 px-3 focus-visible:outline-2 focus-visible:outline-amber ${
                current ? "border-red text-primary" : "border-transparent text-muted hover:text-primary"
              }`}
            >
              {l.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
