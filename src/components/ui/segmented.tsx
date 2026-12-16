"use client";

type SegmentedProps<T extends string | number> = {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
};

/** Toggle group (e.g. "Kuşbakışı (2D) | 3D" on the track page design). */
export function Segmented<T extends string | number>({ label, value, options, onChange }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 rounded-lg border border-subtle bg-surface p-1">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={`min-h-10 rounded-md px-4 text-sm font-bold focus-visible:outline-2 focus-visible:outline-amber ${
              on ? "bg-raised text-amber" : "text-muted hover:text-primary"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
