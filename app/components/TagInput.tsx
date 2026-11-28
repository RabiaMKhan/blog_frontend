"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { X } from "lucide-react";
import { MAX_TAGS, tagSchema } from "@/app/utils/validation";

interface TagInputProps {
  label: string;
  value: string[];
  onChange: (tags: string[]) => void;
  error?: string;
}

// Type a tag and press Enter or comma to add it; Backspace on an empty box removes the last one
export default function TagInput({ label, value, onChange, error }: TagInputProps) {
  const [draft, setDraft] = useState("");
  const [draftError, setDraftError] = useState<string>();
  const id = useId();
  const shownError = draftError ?? error;

  // Adds each valid tag; returns the text of the first one that failed, so it stays in the box
  const addTags = (rawTags: string[]): string => {
    const next = [...value];
    for (const rawTag of rawTags) {
      const raw = rawTag.replace(/^#/, "").trim();
      if (!raw) continue;
      const result = tagSchema.safeParse(raw);
      let error: string | undefined;
      if (!result.success) error = result.error.issues[0].message;
      else if (next.includes(result.data)) error = "You already added this tag";
      else if (next.length >= MAX_TAGS) error = `Use at most ${MAX_TAGS} tags`;

      if (error || !result.success) {
        setDraftError(error);
        onChange(next);
        return raw;
      }
      next.push(result.data);
    }
    onChange(next);
    return "";
  };

  const addDraft = () => setDraft(addTags([draft]));

  // a comma (typed or pasted) ends a tag
  const handleDraftChange = (text: string) => {
    setDraftError(undefined);
    if (!text.includes(",")) {
      setDraft(text);
      return;
    }
    const parts = text.split(",");
    const last = parts.pop() ?? "";
    const failed = addTags(parts);
    setDraft(failed || last);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addDraft();
    } else if (e.key === "Backspace" && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div className="relative flex flex-col gap-1.5 pb-5">
      <label htmlFor={id} className="text-xs font-medium text-muted">
        {label}
      </label>
      <div
        className={`flex flex-wrap items-center gap-1.5 rounded-md border bg-field px-3 py-2 transition focus-within:border-light/80 ${
          shownError ? "border-danger" : "border-field-border hover:border-light/50"
        }`}
      >
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full bg-primary/40 py-0.5 pl-2.5 pr-1 text-xs text-light"
          >
            #{tag}
            <button
              type="button"
              aria-label={`Remove tag ${tag}`}
              onClick={() => onChange(value.filter((t) => t !== tag))}
              className="cursor-pointer rounded-full p-0.5 text-light/70 hover:bg-light/15 hover:text-light"
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          onChange={(e) => handleDraftChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={addDraft}
          placeholder={value.length ? "" : "e.g. react, travel"}
          aria-invalid={!!shownError}
          aria-describedby={`${id}-help`}
          className="min-w-24 flex-1 bg-transparent py-1 text-sm text-light outline-none placeholder:text-light/50"
        />
      </div>
      <p id={`${id}-help`} className={`absolute bottom-0 left-0 text-xs ${shownError ? "text-danger" : "text-muted"}`}>
        {shownError ?? `Press Enter to add · ${value.length}/${MAX_TAGS}`}
      </p>
    </div>
  );
}
