"use client";

import type { RefObject } from "react";
import { Bold, Code, Heading2, Italic, Link2, List, ListOrdered, Quote } from "lucide-react";

type Action = {
  label: string;
  icon: typeof Bold;
  // wraps the selection, or starts each selected line
  before: string;
  after?: string;
  line?: boolean;
  placeholder: string;
};

const ACTIONS: Action[] = [
  { label: "Bold", icon: Bold, before: "**", after: "**", placeholder: "bold text" },
  { label: "Italic", icon: Italic, before: "_", after: "_", placeholder: "italic text" },
  { label: "Heading", icon: Heading2, before: "## ", line: true, placeholder: "Heading" },
  { label: "Link", icon: Link2, before: "[", after: "](https://)", placeholder: "link text" },
  { label: "Quote", icon: Quote, before: "> ", line: true, placeholder: "Quote" },
  { label: "Code", icon: Code, before: "`", after: "`", placeholder: "code" },
  { label: "Bulleted list", icon: List, before: "- ", line: true, placeholder: "List item" },
  { label: "Numbered list", icon: ListOrdered, before: "1. ", line: true, placeholder: "List item" },
];

export default function MarkdownToolbar({
  textareaRef,
  value,
  onChange,
}: {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  value: string;
  onChange: (value: string) => void;
}) {
  const apply = (action: Action) => {
    const el = textareaRef.current;
    if (!el) return;
    const { selectionStart: start, selectionEnd: end } = el;
    const selected = value.slice(start, end) || action.placeholder;

    let insert: string;
    if (action.line) {
      // a line action must start at the beginning of a line
      const atLineStart = start === 0 || value[start - 1] === "\n";
      insert =
        (atLineStart ? "" : "\n") +
        selected
          .split("\n")
          .map((line) => action.before + line)
          .join("\n");
    } else {
      insert = action.before + selected + (action.after ?? "");
    }

    const next = value.slice(0, start) + insert + value.slice(end);
    onChange(next);

    // select the inner text so the user can type over it
    requestAnimationFrame(() => {
      el.focus();
      const innerStart = start + insert.indexOf(selected);
      el.setSelectionRange(innerStart, innerStart + selected.length);
    });
  };

  return (
    <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-0.5">
      {ACTIONS.map((action) => (
        <button
          key={action.label}
          type="button"
          title={action.label}
          aria-label={action.label}
          onClick={() => apply(action)}
          className="cursor-pointer rounded-md p-2 text-light/70 transition hover:bg-light/10 hover:text-light"
        >
          <action.icon size={16} />
        </button>
      ))}
    </div>
  );
}
