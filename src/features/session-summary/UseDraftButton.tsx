"use client";

import { emitPageEvent, type NoteDraftDetail } from "@/lib/page-events";

export function UseDraftButton({ sessionId, doc, driverIds }: Omit<NoteDraftDetail, "sessionId"> & { sessionId: string }) {
  return (
    <button
      type="button"
      onClick={() => emitPageEvent("paddock:note-draft", { sessionId, doc, driverIds })}
      className="min-h-11 shrink-0 rounded-md border border-subtle px-4 font-mono text-xs uppercase tracking-widest text-muted hover:border-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-amber"
    >
      Nota aktar
    </button>
  );
}
