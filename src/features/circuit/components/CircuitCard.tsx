import Link from "next/link";
import { isTrackOutline, TrackMapSvg } from "@/features/track-map";
import type { CircuitListItem } from "../server";

/** /pist list card: small 2D outline, name, place, races held. */
export function CircuitCard({ circuit }: { circuit: CircuitListItem }) {
  const outline = isTrackOutline(circuit.trackOutline) ? circuit.trackOutline : null;
  const place = [circuit.locality, circuit.country].filter(Boolean).join(", ");
  return (
    <Link
      href={`/pist/${circuit.id}`}
      className="group flex h-full flex-col gap-3 rounded-xl border border-subtle bg-surface p-4 transition-colors hover:border-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
    >
      <div className="grid aspect-square place-items-center rounded-lg bg-raised/50 p-2 text-primary">
        {outline ? (
          <TrackMapSvg outline={outline} title={`${circuit.name} pist haritası`} showCorners={false} className="size-full" />
        ) : (
          <span className="text-sm text-muted">Pist çizimi yok</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1">
        <p className="font-mono text-[11px] uppercase tracking-widest text-muted">{place || "—"}</p>
        <p lang="en" className="font-display text-xl font-bold uppercase leading-tight group-hover:text-amber">
          {circuit.name}
        </p>
      </div>
      <p className="font-mono text-xs uppercase tracking-widest text-muted">
        {circuit.raceCount != null ? (
          <>
            <span className="text-amber">{circuit.raceCount}</span> yarış
          </>
        ) : (
          "Yarış sayısı bilinmiyor"
        )}
      </p>
    </Link>
  );
}
