import { DataPanel } from "@/components/ui";
import { getDriverRadioArchive, type RadioArchive } from "../archive";
import { RadioArchiveList } from "./RadioArchiveList";

/** "Telsiz arşivi" on the driver page. OpenF1 trouble only affects this panel. */
export async function DriverRadioArchive({ driverId, year }: { driverId: string; year: number }) {
  let data: RadioArchive | null = null;
  try {
    data = await getDriverRadioArchive(driverId, year);
  } catch (err) {
    console.error("radio archive", err);
  }
  const count = data?.weeks.reduce((n, w) => n + w.clips.length, 0) ?? 0;

  return (
    <DataPanel
      id="telsiz-arsivi"
      eyebrow={`${year} sezonu`}
      title="Telsiz arşivi"
      aside={
        count > 0 && (
          <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
            {count} kayıt · {data!.weeks.length} yarış haftası
          </p>
        )
      }
    >
      {!data ? (
        <p className="text-sm text-muted">Telsiz kayıtları şu an alınamadı. Sayfayı biraz sonra yenile.</p>
      ) : count === 0 ? (
        <p className="text-sm text-muted">Bu sezon için telsiz kaydı yok.</p>
      ) : (
        <RadioArchiveList weeks={data.weeks} driverId={driverId} year={year} />
      )}
      {data && data.missingWeeks.length > 0 && (
        <p className="mt-4 border-t border-subtle pt-3 text-xs text-muted">
          OpenF1&apos;de hiçbir pilotun telsiz kaydı olmayan haftalar:{" "}
          <span lang="en">{data.missingWeeks.map((n) => n.replace(/\s*Grand Prix.*$/i, "")).join(", ")}</span>
        </p>
      )}
    </DataPanel>
  );
}
