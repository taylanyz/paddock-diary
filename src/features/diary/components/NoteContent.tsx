import type { ReactNode } from "react";
import type { NoteMark, NoteNode } from "../lib/note-body";

/**
 * Renders a stored Tiptap document as React elements, without the editor
 * and without dangerouslySetInnerHTML. Works in server and client components.
 */
export function NoteContent({ doc }: { doc: NoteNode }) {
  return <>{renderChildren(doc)}</>;
}

function safeHref(href: unknown): string | null {
  if (typeof href !== "string") return null;
  return /^(https?:|mailto:)/i.test(href) ? href : null;
}

function applyMark(mark: NoteMark, child: ReactNode, key: number): ReactNode {
  switch (mark.type) {
    case "bold":
      return <strong key={key}>{child}</strong>;
    case "italic":
      return <em key={key}>{child}</em>;
    case "underline":
      return <u key={key}>{child}</u>;
    case "strike":
      return <s key={key}>{child}</s>;
    case "code":
      return (
        <code key={key} className="font-mono text-[0.85em]">
          {child}
        </code>
      );
    case "link": {
      const href = safeHref(mark.attrs?.href);
      return href ? (
        <a key={key} href={href} target="_blank" rel="noopener noreferrer" className="underline">
          {child}
        </a>
      ) : (
        child
      );
    }
    default:
      return child;
  }
}

function renderChildren(node: NoteNode): ReactNode[] {
  return (node.content ?? []).map((child, i) => renderNode(child, i));
}

function renderNode(node: NoteNode, key: number): ReactNode {
  const children = renderChildren(node);
  switch (node.type) {
    case "text": {
      let out: ReactNode = node.text ?? "";
      (node.marks ?? []).forEach((m, i) => {
        out = applyMark(m, out, i);
      });
      return <span key={key}>{out}</span>;
    }
    case "paragraph":
      return <p key={key}>{children.length ? children : <br />}</p>;
    case "heading":
      return (
        <p key={key} className="font-hand text-2xl font-bold not-italic">
          {children}
        </p>
      );
    case "bulletList":
      return <ul key={key}>{children}</ul>;
    case "orderedList":
      return <ol key={key}>{children}</ol>;
    case "listItem":
      return <li key={key}>{children}</li>;
    case "blockquote":
      return <blockquote key={key}>{children}</blockquote>;
    case "codeBlock":
      return (
        <pre key={key} className="font-mono text-sm not-italic">
          {children}
        </pre>
      );
    case "hardBreak":
      return <br key={key} />;
    case "horizontalRule":
      return <hr key={key} />;
    default:
      return <span key={key}>{children}</span>;
  }
}
