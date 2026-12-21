import { DataPanel } from "@/components/ui";
import { isTrackOutline } from "@/features/track-map";
import { ReplayPlayer } from "./ReplayPlayer";
import { replayAvailability } from "./server";

export interface ReplayPanelProps {
  sessionId: string;
  /** `Circuit.trackOutline` (JSON); the replay draws cars on this track. */
  outline: unknown;
}

/**
 * Server component for a race or sprint: the replay player when the session
 * has OpenF1 data. The heavy data is built on demand and loaded by the client.
 */
export async function ReplayPanel({ sessionId, outline }: ReplayPanelProps) {
  const availability = await replayAvailability(sessionId);
  const track = isTrackOutline(outline) ? outline : null;

  return (
    <DataPanel
      id={`replay-${sessionId}`}
      eyebrow="Yarış tekrarı · replay"
      title="Pistte tur tur"
      aside={<p className="font-mono text-[11px] uppercase tracking-widest text-muted">Kaynak: OpenF1 location · 0,5 sn adım</p>}
    >
      {!availability.ok || !track ? (
        <p className="text-sm text-muted">
          {!track
            ? "Bu pist için harita verisi yok, replay çizilemiyor."
            : availability.ok
              ? ""
              : availability.reason === "no-openf1"
                ? "Replay OpenF1'den gelir; yalnızca 2023 ve sonrası, içe aktarılmış seanslarda görünür."
                : "Bu seans için replay yok."}
        </p>
      ) : (
        <ReplayPlayer sessionId={sessionId} outline={track} built={availability.built} />
      )}
    </DataPanel>
  );
}
