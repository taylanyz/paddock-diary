const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** True from the Monday of a race week until half a day after its last session. */
export function isRaceWeek(start: Date, end: Date | null, now: Date): boolean {
  const monday =
    Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()) - ((start.getUTCDay() + 6) % 7) * DAY;
  const last = end ? end.getTime() + 12 * HOUR : start.getTime() + 3 * DAY;
  return now.getTime() >= monday && now.getTime() <= last;
}
