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

export type OLap = {
  session_key: number;
  meeting_key: number;
  driver_number: number;
  lap_number: number;
  /** approximate UTC start of the lap (ISO 8601); null on some first laps */
  date_start: string | null;
  /** seconds; null when the lap was not timed */
  lap_duration: number | null;
  duration_sector_1?: number | null;
  duration_sector_2?: number | null;
  duration_sector_3?: number | null;
  is_pit_out_lap?: boolean;
};
/** ~3.7 Hz car telemetry sample. */
export type OCarData = {
  session_key: number;
  meeting_key: number;
  driver_number: number;
  date: string;
  speed: number; // km/h
  throttle: number; // %
  brake: number; // 0 or 100
  n_gear: number;
  rpm: number;
  drs: number;
};

export type OStint = {
  session_key: number;
  driver_number: number;
  stint_number: number;
  lap_start: number | null;
  lap_end: number | null;
  /** SOFT, MEDIUM, HARD, INTERMEDIATE, WET (sometimes UNKNOWN or null) */
  compound: string | null;
  tyre_age_at_start: number | null;
};
export type ORaceControl = {
  session_key: number;
  date: string;
  lap_number: number | null;
  category: string; // "Flag", "SafetyCar", "SessionStatus", "Other"…
  flag: string | null; // "RED", "YELLOW", "CHEQUERED"…
  scope: string | null;
  message: string;
  driver_number: number | null;
};
export type OPit = {
  session_key: number;
  driver_number: number;
  lap_number: number;
  date: string;
  /** pit lane time in seconds */
  pit_duration: number | null;
  stop_duration?: number | null;
};

/** ~3.7 Hz car position on track, same frame as Circuit.trackOutline (≈1/10 m). */
export type OLocation = { driver_number: number; date: string; x: number; y: number; z: number };
/** Emitted when a car's classified position changes. */
export type OPosition = { driver_number: number; date: string; position: number };
/** ~every 4 s in races. Strings like "+1 LAP" when lapped. */
export type OInterval = {
  driver_number: number;
  date: string;
  gap_to_leader: number | string | null;
  interval: number | string | null;
};
export type OTeamRadio = {
  session_key: number;
  meeting_key: number;
  driver_number: number;
  date: string;
  recording_url: string;
};
/**
 * One pass on track (races only, beta endpoint). `position` is the overtaking
 * car's new position. Position swaps in the pit lane are not listed as passes
 * by OpenF1, but swaps during pit cycles may still appear.
 */
export type OOvertake = {
  session_key: number;
  meeting_key: number;
  date: string;
  overtaking_driver_number: number;
  overtaken_driver_number: number;
  position: number;
};

const range = (from: string, to: string) =>
  `&date>=${encodeURIComponent(from)}&date<=${encodeURIComponent(to)}`;

export const seasonRadioPath = (year: number) => `/team_radio?date>=${year}-01-01&date<=${year}-12-31`;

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
  /** Every lap of every driver in a session (one request per session). */
  laps: (sessionKey: number, opts: FetchOptions = {}) =>
    fetchJson<OLap[]>("OPENF1", `/laps?session_key=${sessionKey}`, opts),
  /**
   * Car telemetry of one driver between two instants. Only called for laps the
   * user opens, so the large car_data table is never pulled in bulk.
   */
  carData: (sessionKey: number, driverNumber: number, from: string, to: string, opts: FetchOptions = {}) =>
    fetchJson<OCarData[]>(
      "OPENF1",
      `/car_data?session_key=${sessionKey}&driver_number=${driverNumber}` +
        `&date>=${encodeURIComponent(from)}&date<=${encodeURIComponent(to)}`,
      opts,
    ),
  /** Tyre stints of every driver in a session. */
  stints: (sessionKey: number, opts: FetchOptions = {}) =>
    fetchJson<OStint[]>("OPENF1", `/stints?session_key=${sessionKey}`, opts),
  /** Race control messages: flags, safety car, VSC… */
  raceControl: (sessionKey: number, opts: FetchOptions = {}) =>
    fetchJson<ORaceControl[]>("OPENF1", `/race_control?session_key=${sessionKey}`, opts),
  /** Pit lane visits. */
  pit: (sessionKey: number, opts: FetchOptions = {}) =>
    fetchJson<OPit[]>("OPENF1", `/pit?session_key=${sessionKey}`, opts),
  /**
   * Location of one car in a time window. ~4 MB per car per race, so it is not
   * stored in ApiCache: the replay builder keeps only a resampled copy.
   */
  location: (sessionKey: number, driverNumber: number, from: string, to: string) =>
    fetchJson<OLocation[]>(
      "OPENF1",
      `/location?session_key=${sessionKey}&driver_number=${driverNumber}` + range(from, to),
      { store: false },
    ),
  /**
   * Location of one car over a single lap (~400 rows, a few tens of kB), for the
   * ghost car. Unlike `location`, this small window IS cached in ApiCache, so the
   * same lap is fetched from OpenF1 only once.
   */
  lapLocation: (sessionKey: number, driverNumber: number, from: string, to: string, opts: FetchOptions = {}) =>
    fetchJson<OLocation[]>(
      "OPENF1",
      `/location?session_key=${sessionKey}&driver_number=${driverNumber}` + range(from, to),
      opts,
    ),
  /** Position changes of every car (small, cached). */
  position: (sessionKey: number, opts: FetchOptions = {}) =>
    fetchJson<OPosition[]>("OPENF1", `/position?session_key=${sessionKey}`, opts),
  /** Gaps of every car (~4 MB for a race, not cached; reduced by the replay builder). */
  intervals: (sessionKey: number) =>
    fetchJson<OInterval[]>("OPENF1", `/intervals?session_key=${sessionKey}`, { store: false }),
  /** Team radio clips (URLs to mp3 files on livetiming.formula1.com). */
  teamRadio: (sessionKey: number, opts: FetchOptions = {}) =>
    fetchJson<OTeamRadio[]>("OPENF1", `/team_radio?session_key=${sessionKey}`, opts),
  /** Every clip of every session of a season in one request (~350 KB). */
  seasonRadio: (year: number, opts: FetchOptions = {}) =>
    fetchJson<OTeamRadio[]>("OPENF1", seasonRadioPath(year), opts),
  /** On-track passes of a race or sprint (small, cached). Empty for other sessions. */
  overtakes: (sessionKey: number, opts: FetchOptions = {}) =>
    fetchJson<OOvertake[]>("OPENF1", `/overtakes?session_key=${sessionKey}`, opts),
};
