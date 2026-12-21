// One-off: fills Note.bodyText / Note.bodySearch for notes saved before the
// note_body_text migration. Only those two columns are written; `body` and `updatedAt` are untouched.
// Run: npx tsx --env-file=.env src/features/search/scripts/backfill-body-text.ts
import { db } from "@/lib/db";
import { noteText, parseNoteBody } from "@/features/diary/lib/note-body";
import { searchColumns } from "../lib/text";

async function main() {
  const notes = await db.note.findMany({ select: { id: true, body: true, bodyText: true, bodySearch: true } });
  let changed = 0;
  for (const n of notes) {
    const cols = searchColumns(noteText(parseNoteBody(n.body)));
    if (cols.bodyText === n.bodyText && cols.bodySearch === n.bodySearch) continue;
    // Raw SQL so Prisma's @updatedAt is not bumped (the note would show "düzenlendi").
    await db.$executeRaw`UPDATE "Note" SET "bodyText" = ${cols.bodyText}, "bodySearch" = ${cols.bodySearch} WHERE "id" = ${n.id}`;
    changed++;
  }
  console.log(`notes: ${notes.length}, updated: ${changed}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
