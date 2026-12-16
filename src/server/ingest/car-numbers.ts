import { openf1 } from "./openf1";

/**
 * Car numbers our drivers used in one OpenF1 session. The number can differ
 * from `Driver.permanentNo` (e.g. the champion's #1), so the meeting's OpenF1
 * `drivers` response is matched by three-letter code first. That response is
 * already in ApiCache from the season import.
 */
export async function sessionCarNumbers(
  meetingKey: number | null,
  sessionKey: number,
  drivers: { id: string; code: string | null; permanentNo: number | null }[],
): Promise<Map<string, number>> {
  const rows = meetingKey ? await openf1.drivers(meetingKey) : [];
  const inSession = rows.filter((r) => r.session_key === sessionKey);
  const source = inSession.length ? inSession : rows;
  const out = new Map<string, number>();
  for (const d of drivers) {
    const hit = d.code ? source.find((r) => r.name_acronym === d.code) : undefined;
    const no = hit?.driver_number ?? d.permanentNo;
    if (no != null) out.set(d.id, no);
  }
  return out;
}
