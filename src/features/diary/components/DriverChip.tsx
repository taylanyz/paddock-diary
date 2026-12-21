import Link from "next/link";
import type { DiaryDriver } from "../lib/types";

type ChipDriver = Pick<DiaryDriver, "firstName" | "lastName" | "code" | "teamColorHex" | "teamName"> & {
  id?: string;
};

/**
 * Driver tag on paper: team colour strip + name. No team logos (CLAUDE.md §0).
 * Read-only chips with an `id` link to the driver page ("… hakkında yazdığım her şey");
 * inside the editor (`onRemove`) the chip stays plain with a remove button.
 */
export function DriverChip({
  driver,
  onRemove,
  link = true,
}: {
  driver: ChipDriver;
  onRemove?: () => void;
  /** set false to keep a read-only chip unlinked */
  link?: boolean;
}) {
  const color = driver.teamColorHex ? `#${driver.teamColorHex.replace(/^#/, "")}` : "#9A9FAB";
  const name = `${driver.firstName} ${driver.lastName}`;
  const base =
    "inline-flex min-h-8 items-center gap-2 rounded-full bg-ink/[0.06] pl-1 pr-1 font-sans text-sm not-italic text-ink";
  const strip = <span aria-hidden className="h-5 w-1.5 rounded-full" style={{ background: color }} />;

  if (!onRemove && link && driver.id) {
    return (
      <Link
        href={`/pilot/${encodeURIComponent(driver.id)}`}
        aria-label={`${name}: hakkında yazdığım her şey`}
        title={driver.teamName ?? undefined}
        // The ::before extends the hit area to 44px without changing the chip's look (§8.6).
        className={`${base} relative transition before:absolute before:-inset-y-1.5 before:inset-x-0 before:content-[''] hover:bg-ink/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-red`}
      >
        {strip}
        <span className="pr-2 underline decoration-ink/25 underline-offset-2">{driver.lastName}</span>
      </Link>
    );
  }

  return (
    <span className={base} title={driver.teamName ?? undefined}>
      {strip}
      <span className={onRemove ? "" : "pr-2"}>{driver.lastName}</span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`${name} etiketini kaldır`}
          className="-my-2 grid h-11 w-9 place-items-center rounded-full text-ink/60 hover:text-ink-red focus-visible:outline-2 focus-visible:outline-ink-red"
        >
          ×
        </button>
      )}
    </span>
  );
}
