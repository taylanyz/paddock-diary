import type { DiaryDriver } from "../lib/types";

/** Driver tag on paper: team colour strip + name. No team logos (CLAUDE.md §0). */
export function DriverChip({
  driver,
  onRemove,
}: {
  driver: Pick<DiaryDriver, "firstName" | "lastName" | "code" | "teamColorHex" | "teamName">;
  onRemove?: () => void;
}) {
  const color = driver.teamColorHex ? `#${driver.teamColorHex.replace(/^#/, "")}` : "#9A9FAB";
  const name = `${driver.firstName} ${driver.lastName}`;
  return (
    <span
      className="inline-flex min-h-8 items-center gap-2 rounded-full bg-ink/[0.06] pl-1 pr-1 font-sans text-sm not-italic text-ink"
      title={driver.teamName ?? undefined}
    >
      <span aria-hidden className="h-5 w-1.5 rounded-full" style={{ background: color }} />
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
