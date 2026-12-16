import { DataPanel } from "@/components/ui";
import { RaceStoryChart } from "./RaceStoryChart";
import { getRaceStory } from "./server";
import { TyreStrip } from "./TyreStrip";

export interface RaceStoryPanelProps {
  sessionId: string;
}

/**
 * Server component for a race or sprint: the race story chart (gap to the
 * leader lap by lap) and the tyre strip, from OpenF1 laps, stints, pit and
 * race_control (cached after the first visit).
 */
export async function RaceStoryPanel({ sessionId }: RaceStoryPanelProps) {
  let story: Awaited<ReturnType<typeof getRaceStory>> = null;
  let failed = false;
  try {
    story = await getRaceStory(sessionId);
  } catch (err) {
    console.error("race story", err);
    failed = true;
  }

  if (!story) {
    return (
      <DataPanel id={`hikaye-${sessionId}`} eyebrow="Yarış hikayesi" title="Tur tur yarış">
        <p className="text-sm text-muted">
          {failed
            ? "OpenF1'e ulaşılamadı. Sayfayı biraz sonra yenile."
            : "Bu yarış için tur verisi yok. Yarış hikayesi ve lastik şeridi OpenF1'den gelir, yalnızca 2023 ve sonrası içe aktarılmış seanslarda görünür."}
        </p>
      </DataPanel>
    );
  }

  const winner = story.drivers[0];
  return (
    <div className="space-y-6">
      <DataPanel
        id={`hikaye-${sessionId}`}
        eyebrow="Yarış hikayesi · liderle fark"
        title="Tur tur yarış"
        aside={
          <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
            {story.laps.length} tur · kazanan {winner.code} · kaynak: OpenF1
          </p>
        }
      >
        <RaceStoryChart laps={story.laps} drivers={story.drivers} periods={story.periods} />
      </DataPanel>
      <DataPanel
        id={`lastik-${sessionId}`}
        eyebrow="Lastik şeridi · stint'ler"
        title="Kim hangi lastikle"
        aside={<p className="font-mono text-[11px] uppercase tracking-widest text-muted">Bitiş sırasına göre</p>}
      >
        <TyreStrip drivers={story.drivers} laps={story.laps.length} />
      </DataPanel>
    </div>
  );
}
