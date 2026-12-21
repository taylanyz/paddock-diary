import { DataPanel } from "@/components/ui";
import { db } from "@/lib/db";
import { isTrackOutline } from "@/features/track-map";
import { GhostCar, type GhostDriver } from "./GhostCar";

export interface GhostCarPanelProps {
  sessionId: string;
  /** `Circuit.trackOutline` (JSON); the two cars drive on this track. */
  outline: unknown;
}

const FALLBACK_A = "#2FD3C0"; // accent/teal
const FALLBACK_B = "#FFB020"; // accent/amber

/**
 * Server component: two laps on the track map at once (default: the top two
 * classified drivers' fastest laps). Lap data loads in the browser on demand.
 */
export async function GhostCarPanel({ sessionId, outline }: GhostCarPanelProps) {
  const track = isTrackOutline(outline) ? outline : null;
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

  if (!track || !session?.openf1SessionKey || session.results.length < 2) {
    return (
      <Frame sessionId={sessionId}>
        <p className="text-sm text-muted">
          {!track
            ? "Bu pist için harita verisi yok, hayalet araç çizilemiyor."
            : "Bu seans için konum verisi yok. Hayalet araç OpenF1'den gelir ve yalnızca 2023 ve sonrası, içe aktarılmış seanslarda görünür."}
        </p>
      </Frame>
    );
  }

  const drivers: GhostDriver[] = session.results.map((r, i) => ({
    id: r.driver.id,
    code: r.driver.code ?? r.driver.lastName.slice(0, 3).toUpperCase(),
    name: `${r.driver.firstName} ${r.driver.lastName}`,
    team: r.team.name,
    color: r.team.colorHex ? `#${r.team.colorHex}` : i % 2 ? FALLBACK_B : FALLBACK_A,
  }));

  return (
    <Frame sessionId={sessionId}>
      <GhostCar sessionId={sessionId} outline={track} drivers={drivers} defaultA={drivers[0].id} defaultB={drivers[1].id} />
    </Frame>
  );
}

function Frame({ sessionId, children }: { sessionId: string; children: React.ReactNode }) {
  return (
    <DataPanel
      id={`hayalet-${sessionId}`}
      eyebrow="Hayalet araç · iki tur üst üste"
      title="Aynı anda iki tur"
      aside={<p className="font-mono text-[11px] uppercase tracking-widest text-muted">Kaynak: OpenF1 location</p>}
    >
      {children}
    </DataPanel>
  );
}
