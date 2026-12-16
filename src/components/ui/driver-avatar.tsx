/* eslint-disable @next/next/no-img-element -- remote OpenF1 headshots; next/image remotePatterns not configured yet */

type DriverAvatarProps = {
  firstName: string;
  lastName: string;
  headshotUrl?: string | null;
  teamColor: string;
  size?: number;
};

/** Round photo, or a placeholder with initials when there is none (CLAUDE.md §0). */
export function DriverAvatar({ firstName, lastName, headshotUrl, teamColor, size = 32 }: DriverAvatarProps) {
  const initials = `${firstName[0] ?? ""}${lastName.replace(/^Pilot /, "")[0] ?? ""}`;
  return (
    <span
      lang="en"
      className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-raised font-mono text-[10px] font-medium uppercase text-muted ring-2"
      style={{ width: size, height: size, ["--tw-ring-color" as string]: teamColor }}
      aria-hidden
    >
      {headshotUrl ? (
        <img src={headshotUrl} alt="" className="size-full object-cover object-top" />
      ) : (
        initials
      )}
    </span>
  );
}
