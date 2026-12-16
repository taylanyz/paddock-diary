/**
 * Note bodies are stored in `Note.body` as serialized Tiptap (ProseMirror) JSON.
 * This module is pure (no DB, no React) so it can be used on both sides and tested.
 */

import { DiaryInputError } from "./errors";

export type NoteMark = {
  type: string;
  attrs?: Record<string, unknown>;
};

export type NoteNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: NoteNode[];
  text?: string;
  marks?: NoteMark[];
};

export type NoteDoc = NoteNode & { type: "doc" };

/** Upper bound for a serialized body. A long race-night note is a few KB. */
export const MAX_BODY_BYTES = 200_000;

export const EMPTY_DOC: NoteDoc = { type: "doc", content: [{ type: "paragraph" }] };

function isNode(value: unknown): value is NoteNode {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  if (typeof v.type !== "string") return false;
  if (v.text !== undefined && typeof v.text !== "string") return false;
  if (v.content !== undefined && !(Array.isArray(v.content) && v.content.every(isNode))) {
    return false;
  }
  if (
    v.marks !== undefined &&
    !(
      Array.isArray(v.marks) &&
      v.marks.every((m) => typeof m === "object" && m !== null && typeof m.type === "string")
    )
  ) {
    return false;
  }
  return true;
}

/** Parses a stored body. Legacy/plain strings become a single paragraph. */
export function parseNoteBody(raw: string): NoteDoc {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (isNode(parsed) && parsed.type === "doc") return parsed as NoteDoc;
  } catch {
    // fall through: treat as plain text
  }
  const text = raw.trim();
  if (!text) return EMPTY_DOC;
  return {
    type: "doc",
    content: text.split(/\n{2,}/).map((para) => ({
      type: "paragraph",
      content: [{ type: "text", text: para }],
    })),
  };
}

/**
 * Validates an untrusted body coming from the client and returns the string to store.
 * Throws with a Turkish message suitable for the UI.
 */
export function normalizeIncomingBody(raw: unknown): { body: string; doc: NoteDoc } {
  if (typeof raw !== "string") throw new DiaryInputError("Not içeriği okunamadı.");
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
    throw new DiaryInputError("Not çok uzun.");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new DiaryInputError("Not içeriği okunamadı.");
  }
  if (!isNode(parsed) || parsed.type !== "doc") throw new DiaryInputError("Not içeriği okunamadı.");
  const doc = parsed as NoteDoc;
  if (!noteText(doc).trim()) throw new DiaryInputError("Boş not kaydedilemez.");
  return { body: JSON.stringify(doc), doc };
}

/** Plain text of a document; block nodes are separated by newlines. */
export function noteText(node: NoteNode): string {
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return "\n";
  const inner = (node.content ?? []).map(noteText);
  const isBlockContainer = node.content?.some((c) => c.type !== "text" && c.type !== "hardBreak");
  return inner.join(isBlockContainer ? "\n" : "");
}
