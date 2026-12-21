import { connection } from "next/server";
import { Suspense } from "react";
import { SectionHeading } from "@/components/ui";
import { CircuitCard, getCircuitList } from "@/features/circuit";

export const metadata = { title: "Pistler · Padok Günlüğü" };

/** Every circuit in the calendar, each linking to its permanent page (§4.3). */
export default function CircuitsPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-6 pt-10">
      <Suspense fallback={<CircuitsSkeleton />}>
        <CircuitList />
      </Suspense>
    </div>
  );
}

async function CircuitList() {
  await connection();
  const circuits = await getCircuitList();
  return (
    <section aria-labelledby="pistler-baslik" className="space-y-6">
      <SectionHeading id="pistler-baslik" eyebrow={`${circuits.length} pist · takvim sırasıyla`} title="Pistler" />
      {circuits.length === 0 ? (
        <p className="rounded-lg border border-dashed border-subtle p-10 text-center text-muted">Henüz pist verisi yok.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {circuits.map((c) => (
            <li key={c.id}>
              <CircuitCard circuit={c} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function CircuitsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4" aria-busy="true" aria-label="Pistler yükleniyor">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="aspect-[3/4] animate-pulse rounded-xl bg-surface" />
      ))}
    </div>
  );
}
