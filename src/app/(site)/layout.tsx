import Link from "next/link";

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
          <nav aria-label="Ana menü">
            <ul className="flex items-center gap-1 font-mono text-xs uppercase tracking-widest">
              <li>
                <Link href="/" className="flex min-h-11 items-center rounded-md px-3 text-muted hover:text-primary">
                  Ana sayfa
                </Link>
              </li>
              <li>
                <Link href="/sezon" className="flex min-h-11 items-center rounded-md px-3 text-muted hover:text-primary">
                  Takvim
                </Link>
              </li>
              <li>
                <Link href="/pilotlar" className="flex min-h-11 items-center rounded-md px-3 text-muted hover:text-primary">
                  Pilotlar
                </Link>
              </li>
              <li>
                <Link href="/pist" className="flex min-h-11 items-center rounded-md px-3 text-muted hover:text-primary">
                  Pistler
                </Link>
              </li>
              <li>
                <Link href="/arama" className="flex min-h-11 items-center rounded-md px-3 text-muted hover:text-primary">
                  Ara
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </header>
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
