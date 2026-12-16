/**
 * Stand-ins for components owned by other work packages (docs/PLAN.md,
 * "Bileşen sözleşmesi"). Same names and props as the real ones, so the
 * integration step only swaps the import:
 *
 *   SessionNotes, RaceRatingPanel, MeetingNotes  → "@/features/diary"
 *   TrackMap                       → "@/features/track-map"
 */

function Pending({ label, children, paper = false }: { label: string; children: React.ReactNode; paper?: boolean }) {
  return (
    <div
      className={`flex h-full min-h-40 flex-col gap-1 rounded-lg border border-dashed p-5 ${
        paper ? "justify-start border-ink/25 bg-paper-card text-ink" : "justify-center border-subtle text-muted"
      }`}
      data-placeholder={label}
    >
      {children}
    </div>
  );
}

export function SessionNotes({ sessionId }: { sessionId: string }) {
  return (
    <Pending label="SessionNotes" paper>
      <p className="font-hand text-2xl font-bold text-ink">Notlarım</p>
      <p className="font-serif text-[16px] italic text-ink/70">
        Not alanı yakında burada: seans notları günlük modülüyle gelecek.
      </p>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-widest text-ink/50">seans · {sessionId}</p>
    </Pending>
  );
}

export function RaceRatingPanel({ meetingId }: { meetingId: string }) {
  return (
    <Pending label="RaceRatingPanel" paper>
      <p className="font-hand text-2xl font-bold text-ink">Yarış puanı ve haftanın pilotu</p>
      <p className="font-serif text-[16px] italic text-ink/70">1–10 puan ve haftanın pilotu seçimi günlük modülüyle gelecek.</p>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-widest text-ink/50">hafta · {meetingId}</p>
    </Pending>
  );
}

export function TrackMap({ circuitId, className = "" }: { circuitId: string; className?: string }) {
  return (
    <div className={className}>
      <Pending label="TrackMap">
        <svg viewBox="0 0 200 120" aria-hidden className="mx-auto h-28 w-auto text-subtle">
          <path
            d="M30 90 C 20 60, 40 25, 80 28 S 150 20, 170 45 S 160 95, 120 92 S 60 105, 30 90 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinejoin="round"
            strokeDasharray="10 8"
          />
        </svg>
        <p className="text-center font-mono text-[11px] uppercase tracking-widest">
          Pist haritası yakında · {circuitId}
        </p>
      </Pending>
    </div>
  );
}

export function MeetingNotes({ meetingId, heading = "Hafta notları" }: { meetingId: string; heading?: string }) {
  return (
    <Pending label="MeetingNotes" paper>
      <p className="font-hand text-2xl font-bold text-ink">{heading}</p>
      <p className="font-serif text-[16px] italic text-ink/70">Yarış haftasına bağlı notlar günlük modülüyle gelecek.</p>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-widest text-ink/50">hafta · {meetingId}</p>
    </Pending>
  );
}
