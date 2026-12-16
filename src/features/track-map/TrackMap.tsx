import { db } from "@/lib/db";
import { TrackMapSvg } from "./TrackMapSvg";
import { isTrackOutline } from "./types";

export interface TrackMapProps {
  circuitId: string;
  className?: string;
}

/** Server component: reads Circuit.trackOutline and draws it. */
export async function TrackMap({ circuitId, className }: TrackMapProps) {
  const circuit = await db.circuit.findUnique({
    where: { id: circuitId },
    select: { name: true, trackOutline: true },
  });
  const name = circuit?.name ?? circuitId;

  if (!circuit || !isTrackOutline(circuit.trackOutline)) {
    return (
      <div
        className={className}
        style={{
          display: "grid",
          placeItems: "center",
          aspectRatio: "4 / 3",
          border: "1px dashed var(--border-subtle)",
          borderRadius: 12,
          color: "var(--text-muted)",
          fontSize: 14,
          textAlign: "center",
          padding: 16,
        }}
      >
        {name} için pist haritası henüz hazır değil.
      </div>
    );
  }

  return (
    <figure className={className} style={{ margin: 0 }}>
      <TrackMapSvg outline={circuit.trackOutline} title={`${name} pist haritası`} />
      {circuit.trackOutline.corners.length > 0 && (
        <figcaption style={{ color: "var(--text-muted)", fontSize: 12, fontFamily: "var(--font-data), monospace" }}>
          {circuit.trackOutline.corners.length} viraj · kırmızı çizgi: start/bitiş
        </figcaption>
      )}
    </figure>
  );
}
