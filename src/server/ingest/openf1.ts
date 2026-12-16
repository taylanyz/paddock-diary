import { fetchJson, type FetchOptions } from "./http";

/** Field names per https://openf1.org/docs (checked Dec 2026). */
export type OMeeting = {
  meeting_key: number;
  meeting_name: string;
  meeting_official_name?: string;
  circuit_key: number;
  circuit_short_name?: string;
  country_name?: string;
  location?: string;
  date_start: string;
  date_end?: string;
  is_cancelled?: boolean;
  year: number;
};
export type OSession = {
  session_key: number;
  meeting_key: number;
  session_name: string; // "Practice 1", "Qualifying", "Sprint Qualifying", "Sprint", "Race"...
  session_type: string;
  date_start: string;
  date_end?: string;
  is_cancelled?: boolean;
  year: number;
};
export type ODriver = {
  driver_number: number;
  session_key: number;
  meeting_key: number;
  name_acronym?: string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  team_name?: string;
  team_colour?: string;
  headshot_url?: string | null;
};
export type OSessionResult = {
  session_key: number;
  meeting_key: number;
  driver_number: number;
  position: number | null;
  /** seconds; an array [Q1, Q2, Q3] for qualifying-type sessions */
  duration: number | (number | null)[] | null;
  gap_to_leader?: number | string | (number | string | null)[] | null;
  number_of_laps?: number | null;
  dnf?: boolean;
  dns?: boolean;
  dsq?: boolean;
};

export const openf1 = {
  meetings: (year: number, opts: FetchOptions = {}) =>
    fetchJson<OMeeting[]>("OPENF1", `/meetings?year=${year}`, opts),
  sessions: (year: number, opts: FetchOptions = {}) =>
    fetchJson<OSession[]>("OPENF1", `/sessions?year=${year}`, opts),
  /** All drivers of every session in a meeting (one request per meeting). */
  drivers: (meetingKey: number, opts: FetchOptions = {}) =>
    fetchJson<ODriver[]>("OPENF1", `/drivers?meeting_key=${meetingKey}`, opts),
  /** Classification of every session in a meeting (one request per meeting). */
  sessionResults: (meetingKey: number, opts: FetchOptions = {}) =>
    fetchJson<OSessionResult[]>("OPENF1", `/session_result?meeting_key=${meetingKey}`, opts),
};
