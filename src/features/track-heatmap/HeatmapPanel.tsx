import { DataPanel } from "@/components/ui";
import { isTrackOutline } from "@/features/track-map";
import { SESSION_LABELS } from "@/server/queries/format";
import type { SessionType } from "@/generated/prisma/client";
import { Heatmap, type HeatmapSession } from "./Heatmap";
import { heatmapSessions } from "./server";

export interface HeatmapPanelProps {
  /** The weekend's session ids; those with OpenF1 data and results are offered. */
  sessionIds: string[];
  /** `Circuit.trackOutline` (JSON); corners come from it too. */
  outline: unknown;
  /** Session shown first under "Frenleme" (default: qualifying). */
  defaultSessionId?: string;
}

/** Order of preference for the braking default and for the session picker. */
const ORDER: SessionType[] = ["QUALIFYING", "SPRINT_QUALIFYING", "RACE", "SPRINT", "FP3", "FP2", "FP1"];

/**
 * Server component: track heat map of a race weekend, "Frenleme" (where
 * drivers brake on their fastest laps) and "Geçişler" (where passes happen
 * in the race). Heavy data loads in the browser once the panel is on screen.
 */
export async function HeatmapPanel({ sessionIds, outline, defaultSessionId }: HeatmapPanelProps) {
  const track = isTrackOutline(outline) ? outline : null;
  const options = track && sessionIds.length ? await heatmapSessions(sessionIds) : [];
  const sorted = options.sort((a, b) => ORDER.indexOf(a.type as SessionType) - ORDER.indexOf(b.type as SessionType));
  const sessions: HeatmapSession[] = sorted.map((s) => ({
    id: s.id,
    label: SESSION_LABELS[s.type as SessionType]?.long ?? s.type,
    brakes: s.brakes,
    overtakes: s.overtakes,
  }));
  const brakes = sessions.find((s) => s.id === defaultSessionId && s.brakes) ?? sessions.find((s) => s.brakes);
  const race = sessions.find((s) => s.id === defaultSessionId && s.overtakes) ?? sessions.find((s) => s.overtakes);

  return (
    <DataPanel
      id={`isi-haritasi-${sessionIds[0] ?? "yok"}`}
      eyebrow="Pist ısı haritası"
      title="Fren ve geçiş noktaları"
      aside={<p className="font-mono text-[11px] uppercase tracking-widest text-muted">Kaynak: OpenF1</p>}
    >
      {!track ? (
        <p className="text-sm text-muted">Bu pist için harita verisi yok, ısı haritası çizilemiyor.</p>
      ) : !sessions.length ? (
        <p className="text-sm text-muted">
          Isı haritası OpenF1 verisinden gelir; yalnızca 2023 ve sonrası, sonuçları içe aktarılmış seanslarda görünür.
        </p>
      ) : (
        <Heatmap outline={track} sessions={sessions} defaultBrakes={brakes?.id ?? null} defaultOvertakes={race?.id ?? null} />
      )}
    </DataPanel>
  );
}
