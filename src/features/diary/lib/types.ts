import type { DriverRef } from "./detect-drivers";

export type DiaryDriver = DriverRef & { teamColorHex: string | null; teamName: string | null };

export type DiaryNote = {
  id: string;
  body: string;
  createdLabel: string;
  updatedLabel: string | null;
  driverIds: string[];
};
