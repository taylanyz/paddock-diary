import type { ReactNode } from "react";

type ChipProps = {
  children: ReactNode;
  /** Any CSS colour for the leading dot; omit for no dot. */
  dot?: string;
  tone?: "default" | "amber" | "red" | "teal";
  className?: string;
};

const tones = {
  default: "border-subtle text-muted",
  amber: "border-amber/40 text-amber",
  red: "border-red/50 text-red",
  teal: "border-teal/40 text-teal",
};

/** Coloured dot + monospace uppercase label — CLAUDE.md §8.5. */
export function Chip({ children, dot, tone = "default", className = "" }: ChipProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium uppercase leading-none tracking-widest ${tones[tone]} ${className}`}
    >
      {dot && <span aria-hidden className="size-1.5 rounded-full" style={{ background: dot }} />}
      {children}
    </span>
  );
}

/** Marks fictional data until the real importer lands (CLAUDE.md §0). */
export function SampleBadge({ className = "" }: { className?: string }) {
  return (
    <Chip tone="amber" dot="var(--accent-amber)" className={className}>
      Örnek veri
    </Chip>
  );
}
