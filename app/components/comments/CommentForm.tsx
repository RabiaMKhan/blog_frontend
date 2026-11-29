"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Button from "@/app/components/Button";
import { COMMENT_MAX_LENGTH, commentSchema } from "@/app/utils/validation";

interface CommentFormProps {
  initialValue?: string;
  placeholder?: string;
  submitLabel: string;
  autoFocus?: boolean;
  // resolves on success; the form clears itself
  onSubmit: (content: string) => Promise<unknown>;
  onCancel?: () => void;
}

export default function CommentForm({
  initialValue = "",
  placeholder = "Share your thoughts...",
  submitLabel,
  autoFocus,
  onSubmit,
  onCancel,
}: CommentFormProps) {
  const [content, setContent] = useState(initialValue);
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const id = useId();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // when editing, put the cursor after the existing text
  useEffect(() => {
    const el = textareaRef.current;
    if (!autoFocus || !el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, [autoFocus]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = commentSchema.safeParse({ content });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(result.data.content);
      setContent("");
    } catch {
      // the caller shows the error; keep the text so it isn't lost
    } finally {
      setSubmitting(false);
    }
  };

  const remaining = COMMENT_MAX_LENGTH - content.length;

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
      <label htmlFor={id} className="sr-only">
        {submitLabel}
      </label>
      <textarea
        id={id}
        ref={textareaRef}
        value={content}
        rows={3}
        maxLength={COMMENT_MAX_LENGTH}
        placeholder={placeholder}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(e) => {
          setContent(e.target.value);
          setError(undefined);
        }}
        className={`w-full resize-y rounded-md border bg-field px-4 py-3 text-sm text-light outline-none transition placeholder:text-light/50 ${
          error ? "border-danger" : "border-field-border hover:border-light/50 focus:border-light/80"
        }`}
      />
      <div className="flex items-center justify-between gap-3">
        <p
          id={`${id}-error`}
          className={`text-xs ${error ? "text-danger" : remaining < 100 ? "text-light/70" : "text-muted"}`}
        >
          {error ?? `${remaining} characters left`}
        </p>
        <div className="flex gap-2">
          {onCancel && (
            <Button variant="ghost" size="sm" onClick={onCancel} disabled={submitting}>
              Cancel
            </Button>
          )}
          <Button type="submit" size="sm" loading={submitting}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}
