/**
 * Paper surface for personal sections (CLAUDE.md §8.2): cream paper, ruled
 * lines, handwritten headings, serif italic text. Line height and the ruled
 * background share one 28px rhythm.
 */
export const paperSection =
  "rounded-2xl bg-paper text-ink p-5 sm:p-6 shadow-[inset_0_0_0_1px_rgba(43,38,32,0.08)]";

export const paperCard =
  "rounded-xl bg-paper-card text-ink shadow-[0_1px_0_rgba(43,38,32,0.12),0_0_0_1px_rgba(43,38,32,0.08)]";

export const ruled =
  "bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_27px,rgba(43,38,32,0.12)_27px,rgba(43,38,32,0.12)_28px)] bg-[length:100%_28px]";

/** Typography for both the read-only note and the editor. */
export const noteProse = [
  "font-serif italic text-[17px] leading-[28px] text-ink",
  "[&_p]:min-h-[28px]",
  "[&_strong]:font-semibold",
  "[&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6",
  "[&_blockquote]:border-l-2 [&_blockquote]:border-ink-red [&_blockquote]:pl-3 [&_blockquote]:text-ink-red",
  "[&_hr]:my-[13px] [&_hr]:border-ink/20",
  "[&_a]:text-ink-red",
].join(" ");

export const handHeading = "font-hand text-3xl font-bold leading-none text-ink";

export const inkButton =
  "inline-flex min-h-11 items-center justify-center rounded-lg bg-ink px-4 font-sans text-sm font-bold not-italic text-paper-card transition hover:bg-ink/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-red disabled:opacity-50";

export const inkGhostButton =
  "inline-flex min-h-11 items-center justify-center rounded-lg px-3 font-sans text-sm font-medium not-italic text-ink/80 transition hover:bg-ink/5 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-red disabled:opacity-50";
