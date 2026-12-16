import { DataPanel } from "@/components/ui";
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
      <Frame sessionId={sessionId}>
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
    <Frame sessionId={sessionId}>
      <TelemetryCompare sessionId={sessionId} drivers={drivers} defaultA={drivers[0].id} defaultB={drivers[1].id} />
    </Frame>
  );
}

function Frame({ sessionId, children }: { sessionId: string; children: React.ReactNode }) {
  return (
    <DataPanel
      id={`telemetri-${sessionId}`}
      eyebrow="Telemetri · tur karşılaştırma"
      title="Viraj viraj iki tur"
      aside={<p className="font-mono text-[11px] uppercase tracking-widest text-muted">Kaynak: OpenF1 car_data · ~3,7 Hz</p>}
    >
      {children}
    </DataPanel>
  );
}
