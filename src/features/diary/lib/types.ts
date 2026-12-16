import type { DriverRef } from "./detect-drivers";

export type DiaryDriver = DriverRef & { teamColorHex: string | null; teamName: string | null };

export type DiaryNote = {
  id: string;
  body: string;
  createdLabel: string;
  updatedLabel: string | null;
  driverIds: string[];
  /** lap the note is about (optional) */
  lap: number | null;
  /** attached team radio clip (optional) */
  radio: NoteRadio | null;
};

/** A team radio clip on a note (same shape as the page event's RadioRef). */
export type NoteRadio = {
  url: string;
  /** ISO date */
  at: string;
  driverId: string | null;
};

/** What a session's notes need to open the lap comparison. */
export type CompareContext = {
  /** drivers with results in the session, best first */
  driverIds: string[];
  /** race or sprint: lap N is the same moment for every car */
  sameLap: boolean;
};
