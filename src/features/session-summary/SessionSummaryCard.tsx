import { getSessionSummary } from "./server";
import { summaryToNoteDoc } from "./lib/summary";
import { UseDraftButton } from "./UseDraftButton";

/**
 * Server component: the automatic summary draft of a session, on the data
 * surface, with a button that copies it into the session's note editor.
 */
export async function SessionSummaryCard({ sessionId }: { sessionId: string }) {
  let summary: Awaited<ReturnType<typeof getSessionSummary>> = null;
  try {
    summary = await getSessionSummary(sessionId);
  } catch (err) {
    console.error("session summary", err);
  }
  if (!summary) return null;

  return (
    <section aria-labelledby={`ozet-${sessionId}`} className="rounded-xl border border-subtle bg-surface p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">Otomatik özet taslağı</p>
          <h3 id={`ozet-${sessionId}`} className="mt-1 font-display text-2xl font-extrabold uppercase leading-none">
            Seans kısaca
          </h3>
        </div>
        <UseDraftButton sessionId={sessionId} doc={summaryToNoteDoc(summary)} driverIds={summary.driverIds} />
      </div>
      <ul className="mt-4 flex list-none flex-col gap-2 text-sm leading-relaxed">
        {summary.lines.map((line) => (
          <li key={line} className="flex gap-2">
            <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-teal" />
            <span>{line}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted">
        Sonuçlardan ve OpenF1 yarış kontrolü mesajlarından
      </p>
    </section>
  );
}
