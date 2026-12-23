import Link from "next/link";
import { Suspense } from "react";
import { NavLinks, NavList } from "@/features/navigation/NavLinks";
import { ThisWeekLink } from "@/features/navigation/ThisWeekLink";
import { QuickSearch, SearchTrigger } from "@/features/search/components/QuickSearch";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a
        href="#icerik"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-amber focus:px-4 focus:py-2 focus:text-black"
      >
        İçeriğe geç
      </a>
      <header className="sticky top-0 z-30 border-b border-subtle bg-bg/90 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-4 px-6">
          <Link href="/" className="flex min-h-11 items-center gap-2.5" aria-label="Padok Günlüğü ana sayfa">
            <span aria-hidden className="flex gap-0.5">
              <span className="h-4 w-1.5 -skew-x-12 bg-red" />
              <span className="h-4 w-1.5 -skew-x-12 bg-amber" />
              <span className="h-4 w-1.5 -skew-x-12 bg-teal" />
            </span>
            <span className="font-display text-xl font-extrabold uppercase tracking-wide">Padok Günlüğü</span>
          </Link>
          <div className="flex items-center gap-3">
            <nav aria-label="Ana menü">
              <Suspense fallback={<NavList />}>
                <NavLinks />
              </Suspense>
            </nav>
            <SearchTrigger />
            <Suspense fallback={null}>
              <ThisWeekLink />
            </Suspense>
          </div>
        </div>
      </header>
      <QuickSearch />
      <main id="icerik" className="w-full flex-1 pb-24">
        {children}
      </main>
      <footer className="border-t border-subtle">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap justify-between gap-2 px-6 py-6 font-mono text-[11px] uppercase tracking-widest text-muted sm:px-6">
          <span>Padok Günlüğü · kişisel kullanım</span>
          <span>Veri: OpenF1 · Jolpica · F1 ile resmi bağı yoktur</span>
        </div>
      </footer>
    </>
  );
}
