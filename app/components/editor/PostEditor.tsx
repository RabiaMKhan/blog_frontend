"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Eye, PenLine } from "lucide-react";
import { toast } from "sonner";
import Button from "@/app/components/Button";
import CoverImage from "@/app/components/CoverImage";
import FormAlert from "@/app/components/FormAlert";
import Markdown from "@/app/components/Markdown";
import TagInput from "@/app/components/TagInput";
import TextInput from "@/app/components/TextInput";
import { getApiError } from "@/app/lib/api/errors";
import { postsApi, queryKeys } from "@/app/lib/api/posts";
import { refreshPostCache } from "@/app/lib/server/actions";
import { getCoverUrl, makeExcerpt, readingTime } from "@/app/utils/format";
import type { Post, PostFormErrors, PostFormValues, PostInput, PostStatus } from "@/app/utils/types";
import { EXCERPT_MAX_LENGTH, TITLE_MAX_LENGTH, getFieldErrors, postSchema } from "@/app/utils/validation";
import MarkdownToolbar from "./MarkdownToolbar";

const emptyValues: PostFormValues = { title: "", content: "", excerpt: "", coverImg: "", tags: [] };

function toFormValues(post: Post): PostFormValues {
  return {
    title: post.title,
    content: post.content,
    excerpt: post.excerpt ?? "",
    coverImg: getCoverUrl(post.coverImg) ?? "",
    tags: post.tags ?? [],
  };
}

// Used by /write (new post) and /posts/[slug]/edit
export default function PostEditor({ post }: { post?: Post }) {
  const isEdit = Boolean(post);
  const [initialValues] = useState(() => (post ? toFormValues(post) : emptyValues));
  const [values, setValues] = useState<PostFormValues>(initialValues);
  const [errors, setErrors] = useState<PostFormErrors>({});
  const [formError, setFormError] = useState<string>();
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [savedAs, setSavedAs] = useState<PostStatus | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const router = useRouter();
  const queryClient = useQueryClient();

  const isDirty = JSON.stringify(values) !== JSON.stringify(initialValues);

  // warn before closing the tab with unsaved changes (not after a save)
  useEffect(() => {
    if (!isDirty || savedAs) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty, savedAs]);

  const save = useMutation({
    mutationFn: (input: PostInput) => (post ? postsApi.update(post._id, input) : postsApi.create(input)),
    onSuccess: async ({ post: saved }) => {
      setSavedAs(saved.status);
      queryClient.invalidateQueries({ queryKey: queryKeys.myPosts() });
      queryClient.removeQueries({ queryKey: ["post", saved.slug] });
      // expire the cached feed and post page first, so the next page shows the change
      await refreshPostCache(post && post.slug !== saved.slug ? [post.slug, saved.slug] : [saved.slug]);

      if (saved.status === "published") {
        toast.success(isEdit && post?.status === "published" ? "Post updated." : "Post published!");
        router.push(`/posts/${saved.slug}`);
      } else {
        toast.success(post?.status === "published" ? "Post moved back to drafts." : "Draft saved.");
        router.push("/dashboard");
      }
    },
    onError: (error) => {
      const { message, fieldErrors } = getApiError(error);
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors as PostFormErrors);
      setFormError(message);
    },
  });

  const setField = <K extends keyof PostFormValues>(field: K, value: PostFormValues[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setFormError(undefined);
  };

  const submit = (status: PostStatus) => {
    const validationErrors = getFieldErrors(postSchema, values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      // the content box is hidden on the preview tab
      if (validationErrors.content) setTab("write");
      setFormError("Please fix the highlighted fields.");
      return;
    }

    const parsed = postSchema.parse(values);
    save.mutate({
      title: parsed.title,
      content: parsed.content,
      // the API would cut the excerpt from raw Markdown ("## Intro **hi**"), so send plain text
      excerpt: parsed.excerpt || makeExcerpt(parsed.content),
      coverImg: parsed.coverImg || null,
      tags: parsed.tags,
      status,
    });
  };

  const isPublished = post?.status === "published";
  const pendingStatus = save.isPending ? save.variables?.status : undefined;
  const coverUrl = getCoverUrl(values.coverImg);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section className="rounded-2xl bg-card p-5 sm:p-8">
        <FormAlert>{formError}</FormAlert>

        <label htmlFor="post-title" className="sr-only">
          Title
        </label>
        <input
          id="post-title"
          value={values.title}
          maxLength={TITLE_MAX_LENGTH}
          onChange={(e) => setField("title", e.target.value)}
          placeholder="Post title"
          aria-invalid={!!errors.title}
          aria-describedby={errors.title ? "post-title-error" : undefined}
          className="w-full bg-transparent text-3xl font-medium text-light outline-none placeholder:text-light/30 sm:text-4xl"
        />
        <p id="post-title-error" className="mt-1 h-4 text-xs text-danger">
          {errors.title}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-field-border pb-2">
          <div role="tablist" aria-label="Editor mode" className="flex gap-1">
            {(["write", "preview"] as const).map((name) => (
              <button
                key={name}
                type="button"
                role="tab"
                aria-selected={tab === name}
                onClick={() => setTab(name)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition ${
                  tab === name ? "bg-field text-light" : "text-muted hover:text-light"
                }`}
              >
                {name === "write" ? <PenLine size={14} aria-hidden /> : <Eye size={14} aria-hidden />}
                {name === "write" ? "Write" : "Preview"}
              </button>
            ))}
          </div>
          {tab === "write" && (
            <MarkdownToolbar
              textareaRef={textareaRef}
              value={values.content}
              onChange={(content) => setField("content", content)}
            />
          )}
        </div>

        {tab === "write" ? (
          <>
            <label htmlFor="post-content" className="sr-only">
              Content
            </label>
            <textarea
              id="post-content"
              ref={textareaRef}
              value={values.content}
              onChange={(e) => setField("content", e.target.value)}
              placeholder={"Tell your story...\n\nMarkdown works here: **bold**, _italic_, ## headings, - lists, [links](https://example.com) and `code`."}
              aria-invalid={!!errors.content}
              aria-describedby="post-content-help"
              className="mt-4 min-h-[28rem] w-full resize-y bg-transparent font-mono text-sm leading-relaxed text-light/90 outline-none placeholder:text-light/30"
            />
          </>
        ) : (
          <div className="mt-6 min-h-[28rem]">
            {values.content.trim() ? (
              <Markdown>{values.content}</Markdown>
            ) : (
              <p className="text-sm text-muted">Nothing to preview yet.</p>
            )}
          </div>
        )}
        <p
          id="post-content-help"
          className={`mt-2 text-xs ${errors.content ? "text-danger" : "text-muted"}`}
        >
          {errors.content ?? (values.content.trim() ? readingTime(values.content) : "Markdown supported")}
        </p>
      </section>

      <aside className="flex flex-col gap-6">
        <section className="rounded-2xl bg-card p-5">
          <h2 className="text-sm font-medium text-light">{isEdit ? "Update post" : "Publish"}</h2>
          <p className="mt-1 text-xs text-muted">
            {isPublished
              ? "This post is live. Updates show right away."
              : "Drafts are only visible to you."}
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <Button
              onClick={() => submit("published")}
              loading={pendingStatus === "published"}
              disabled={save.isPending}
            >
              {isPublished ? "Update post" : "Publish"}
            </Button>
            <Button
              variant="secondary"
              onClick={() => submit("draft")}
              loading={pendingStatus === "draft"}
              disabled={save.isPending}
            >
              {isPublished ? "Unpublish (move to drafts)" : "Save draft"}
            </Button>
            <Link
              href={isPublished && post ? `/posts/${post.slug}` : "/dashboard"}
              className="mt-1 text-center text-xs text-muted transition hover:text-light"
            >
              Cancel
            </Link>
          </div>
        </section>

        <section className="rounded-2xl bg-card p-5">
          <h2 className="mb-3 text-sm font-medium text-light">Details</h2>
          <TextInput
            label="Cover image link (optional)"
            name="coverImg"
            type="url"
            placeholder="https://images.example.com/photo.jpg"
            value={values.coverImg}
            onChange={(e) => setField("coverImg", e.target.value)}
            error={errors.coverImg}
          />
          {coverUrl && (
            <div className="-mt-2 mb-4 aspect-video overflow-hidden rounded-md bg-field">
              <CoverImage cover={coverUrl} alt="Cover preview" />
            </div>
          )}

          <TagInput label="Tags" value={values.tags} onChange={(tags) => setField("tags", tags)} error={errors.tags} />

          <div className="relative flex flex-col gap-1.5 pb-5">
            <label htmlFor="post-excerpt" className="text-xs font-medium text-muted">
              Summary (optional)
            </label>
            <textarea
              id="post-excerpt"
              rows={4}
              maxLength={EXCERPT_MAX_LENGTH}
              value={values.excerpt}
              onChange={(e) => setField("excerpt", e.target.value)}
              placeholder="Shown on the post list. Leave empty to use the start of your post."
              aria-invalid={!!errors.excerpt}
              className={`w-full resize-none rounded-md border bg-field px-3 py-2.5 text-sm text-light outline-none transition placeholder:text-light/50 ${
                errors.excerpt ? "border-danger" : "border-field-border hover:border-light/50 focus:border-light/80"
              }`}
            />
            <p className={`absolute bottom-0 left-0 text-xs ${errors.excerpt ? "text-danger" : "text-muted"}`}>
              {errors.excerpt ?? `${values.excerpt.length}/${EXCERPT_MAX_LENGTH}`}
            </p>
          </div>
        </section>
      </aside>
    </div>
  );
}
