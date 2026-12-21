import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Championships, getSeasonData, latestSeasonYear } from "@/features/season-stats";

export const metadata: Metadata = { title: "Pilotlar ve takımlar · Padok Günlüğü" };

export default function DriversPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 pt-10">
      <header className="flex flex-col gap-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">Şampiyona</p>
        <h1 className="font-display text-5xl font-extrabold uppercase leading-none">Pilotlar ve takımlar</h1>
        <p className="text-sm text-muted">Bir pilota ya da takıma tıkla: sezonu, takım arkadaşıyla karşılaştırması ve hakkında yazdıkların.</p>
      </header>
      <Suspense fallback={<div aria-busy className="h-96 animate-pulse rounded-xl bg-surface" />}>
        <Tables />
      </Suspense>
    </div>
  );
}

async function Tables() {
  await connection();
  const year = await latestSeasonYear();
  if (!year) {
    return <p className="rounded-xl border border-dashed border-subtle p-10 text-center text-muted">Henüz sonuç yok.</p>;
  }
  return <Championships data={await getSeasonData(year)} />;
}
