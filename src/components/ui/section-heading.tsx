import type { ReactNode } from "react";

type SectionHeadingProps = {
  id?: string;
  eyebrow?: string;
  title: string;
  aside?: ReactNode;
  as?: "h1" | "h2" | "h3";
};

/** Big, condensed, uppercase heading with a small monospace eyebrow (§8.2). */
export function SectionHeading({ id, eyebrow, title, aside, as: Tag = "h2" }: SectionHeadingProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">{eyebrow}</p>}
        <Tag id={id} className="mt-1 font-display text-3xl font-extrabold uppercase leading-none sm:text-4xl">
          {title}
        </Tag>
      </div>
      {aside}
    </div>
  );
}
