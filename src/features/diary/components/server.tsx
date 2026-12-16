import { connection } from "next/server";
import { Suspense } from "react";
import { getNotes, getRating, getSessionContext, getWeekendDrivers, meetingExists } from "../queries";
import { NotesBoard } from "./NotesBoard";
import { RatingForm } from "./RatingForm";
import { handHeading, paperSection } from "./styles";

const SESSION_HEADINGS: Record<string, string> = {
  FP1: "1. antrenman notlarım",
  FP2: "2. antrenman notlarım",
  FP3: "3. antrenman notlarım",
  SPRINT_QUALIFYING: "Sprint sıralama notlarım",
  SPRINT: "Sprint notlarım",
  QUALIFYING: "Sıralama notlarım",
  RACE: "Yarış notlarım",
};

function NotesFallback({ heading }: { heading: string }) {
  return (
    <section aria-busy className={`${paperSection} flex flex-col gap-4`}>
      <h3 className={handHeading}>{heading}</h3>
      <div className="h-28 animate-pulse rounded-xl bg-paper-card" />
    </section>
  );
}

function Missing({ text }: { text: string }) {
  return (
    <section className={paperSection}>
      <p className="font-serif italic text-ink/80">{text}</p>
    </section>
  );
}

async function SessionNotesInner({ sessionId }: { sessionId: string }) {
  await connection();
  const session = await getSessionContext(sessionId);
  if (!session) return <Missing text="Bu seans bulunamadı." />;
  const [notes, drivers] = await Promise.all([
    getNotes({ meetingId: session.meetingId, sessionId }),
    getWeekendDrivers(session.meetingId),
  ]);
  return (
    <NotesBoard
      meetingId={session.meetingId}
      sessionId={sessionId}
      heading={SESSION_HEADINGS[session.type] ?? "Notlarım"}
      notes={notes}
      drivers={drivers}
      compare={
        session.openf1SessionKey && session.results.length >= 2
          ? {
              driverIds: session.results.map((r) => r.driverId),
              sameLap: session.type === "RACE" || session.type === "SPRINT",
            }
          : null
      }
    />
  );
}

/** Notes for one session (FP, qualifying, sprint, race), on a paper surface. */
export function SessionNotes({ sessionId }: { sessionId: string }) {
  return (
    <Suspense fallback={<NotesFallback heading="Notlarım" />}>
      <SessionNotesInner sessionId={sessionId} />
    </Suspense>
  );
}

async function MeetingNotesInner({ meetingId, heading }: { meetingId: string; heading: string }) {
  await connection();
  if (!(await meetingExists(meetingId))) return <Missing text="Bu yarış haftası bulunamadı." />;
  const [notes, drivers] = await Promise.all([
    getNotes({ meetingId, sessionId: null }),
    getWeekendDrivers(meetingId),
  ]);
  return (
    <NotesBoard meetingId={meetingId} sessionId={null} heading={heading} notes={notes} drivers={drivers} />
  );
}

/**
 * Weekend-level notes not tied to a session (e.g. "Yarış öncesi" / "Yarış sonrası").
 * Optional extra beyond the PLAN.md contract.
 */
export function MeetingNotes({
  meetingId,
  heading = "Hafta notlarım",
}: {
  meetingId: string;
  heading?: string;
}) {
  return (
    <Suspense fallback={<NotesFallback heading={heading} />}>
      <MeetingNotesInner meetingId={meetingId} heading={heading} />
    </Suspense>
  );
}

const ratingCard = "rounded-2xl border border-subtle bg-surface p-5 sm:p-6";

async function RaceRatingInner({ meetingId }: { meetingId: string }) {
  await connection();
  if (!(await meetingExists(meetingId))) {
    return (
      <section className={ratingCard}>
        <p className="text-muted">Bu yarış haftası bulunamadı.</p>
      </section>
    );
  }
  const [rating, drivers] = await Promise.all([getRating(meetingId), getWeekendDrivers(meetingId)]);
  return (
    <section aria-label="Yarış puanı ve haftanın pilotu" className={ratingCard}>
      <RatingForm
        meetingId={meetingId}
        drivers={drivers}
        initialScore={rating?.score ?? null}
        initialDriverId={rating?.driverOfTheWeekId ?? null}
      />
    </section>
  );
}

/** 1–10 race rating + driver of the week for a race weekend. */
export function RaceRatingPanel({ meetingId }: { meetingId: string }) {
  return (
    <Suspense
      fallback={<section aria-busy className={`${ratingCard} h-56 animate-pulse`} />}
    >
      <RaceRatingInner meetingId={meetingId} />
    </Suspense>
  );
}
