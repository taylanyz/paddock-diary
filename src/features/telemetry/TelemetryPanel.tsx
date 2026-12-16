import { db } from "@/lib/db";
import { TelemetryCompare, type TelemetryDriver } from "./TelemetryCompare";

export interface TelemetryPanelProps {
  sessionId: string;
}

const FALLBACK_A = "#2FD3C0"; // accent/teal
const FALLBACK_B = "#FFB020"; // accent/amber

/**
 * Server component: lap telemetry comparison for one session.
 * Lists the classified drivers; the charts load lap data on demand.
 */
export async function TelemetryPanel({ sessionId }: TelemetryPanelProps) {
  const session = await db.session.findUnique({
    where: { id: sessionId },
    select: {
      openf1SessionKey: true,
      results: {
        orderBy: [{ position: { sort: "asc", nulls: "last" } }],
        select: {
          driver: { select: { id: true, code: true, firstName: true, lastName: true } },
          team: { select: { name: true, colorHex: true } },
        },
      },
    },
  });

  if (!session?.openf1SessionKey || session.results.length < 2) {
    return (
      <Frame>
        <p className="text-sm text-muted">
          Bu seans için telemetri yok. Telemetri OpenF1&apos;den gelir ve yalnızca 2023 ve sonrası, içe aktarılmış
          seanslarda görünür (<code className="font-mono text-primary">npm run import -- 2026</code>).
        </p>
      </Frame>
    );
  }

  const drivers: TelemetryDriver[] = session.results.map((r, i) => ({
    id: r.driver.id,
    code: r.driver.code ?? r.driver.lastName.slice(0, 3).toUpperCase(),
    name: `${r.driver.firstName} ${r.driver.lastName}`,
    team: r.team.name,
    color: r.team.colorHex ? `#${r.team.colorHex}` : i % 2 ? FALLBACK_B : FALLBACK_A,
  }));

  return (
    <Frame>
      <TelemetryCompare sessionId={sessionId} drivers={drivers} defaultA={drivers[0].id} defaultB={drivers[1].id} />
    </Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <section aria-label="Telemetri karşılaştırma" className="rounded-lg border border-subtle bg-surface p-5">
      <div className="mb-4 flex items-baseline justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">Veri</p>
          <h3 className="font-display text-3xl font-extrabold uppercase leading-none">Telemetri karşılaştırma</h3>
        </div>
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted">Kaynak: OpenF1 car_data · ~3,7 Hz</p>
      </div>
      {children}
    </section>
  );
}
