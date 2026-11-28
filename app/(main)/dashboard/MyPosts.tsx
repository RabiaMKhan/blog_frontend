"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FilePlus2,
  Heart,
  MessageCircle,
  Pencil,
  Search,
  Trash2,
  Upload,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";
import Button, { buttonClass } from "@/app/components/Button";
import ConfirmDialog from "@/app/components/ConfirmDialog";
import { getErrorMessage } from "@/app/lib/api/errors";
import { postsApi, queryKeys, type MyPostsQuery } from "@/app/lib/api/posts";
import { useAuth } from "@/app/lib/auth-store";
import { refreshPostCache } from "@/app/lib/server/actions";
import { formatDate } from "@/app/utils/format";
import type { PostStatus, PostSummary } from "@/app/utils/types";

const FILTERS: { label: string; value?: PostStatus }[] = [
  { label: "All" },
  { label: "Published", value: "published" },
  { label: "Drafts", value: "draft" },
];

export default function MyPosts() {
  const { user } = useAuth();
  const [status, setStatus] = useState<PostStatus | undefined>();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<PostSummary | null>(null);
  const queryClient = useQueryClient();

  // search a moment after the user stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const query: MyPostsQuery = { page, status, search };
  const posts = useQuery({
    queryKey: [...queryKeys.myPosts(query), user?._id],
    queryFn: () => postsApi.mine(query),
    placeholderData: keepPreviousData,
  });

  const afterChange = (slug: string) => {
    void refreshPostCache([slug]);
    return queryClient.invalidateQueries({ queryKey: queryKeys.myPosts() });
  };

  const toggleStatus = useMutation({
    mutationFn: (post: PostSummary) =>
      postsApi.update(post._id, { status: post.status === "published" ? "draft" : "published" }),
    onSuccess: ({ post }) => {
      toast.success(post.status === "published" ? "Post published!" : "Post moved to drafts.");
      return afterChange(post.slug);
    },
    onError: (error) => toast.error(getErrorMessage(error, "Couldn't change the post.")),
  });

  const remove = useMutation({
    mutationFn: (post: PostSummary) => postsApi.remove(post._id),
    onSuccess: (_data, post) => {
      setDeleting(null);
      toast.success("Post deleted.");
      // the last post on a page is gone - step back a page
      if (posts.data?.posts.length === 1 && page > 1) setPage(page - 1);
      return afterChange(post.slug);
    },
    onError: (error) => {
      setDeleting(null);
      toast.error(getErrorMessage(error, "Couldn't delete the post."));
    },
  });

  const list = posts.data?.posts ?? [];
  const pagination = posts.data?.pagination;
  const isFiltered = Boolean(status || search);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-light">My posts</h1>
          <p className="mt-1 text-sm text-light/70">Your drafts and published posts, newest edits first.</p>
        </div>
        <Link href="/write" className={buttonClass("primary", "md", "py-2.5")}>
          <FilePlus2 size={16} aria-hidden /> New post
        </Link>
      </div>

      <div className="rounded-2xl bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-field-border p-4">
          <div role="tablist" aria-label="Filter by status" className="flex gap-1 rounded-lg bg-field p-1">
            {FILTERS.map((filter) => (
              <button
                key={filter.label}
                type="button"
                role="tab"
                aria-selected={status === filter.value}
                onClick={() => {
                  setStatus(filter.value);
                  setPage(1);
                }}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-sm transition ${
                  status === filter.value ? "bg-primary text-light" : "text-light/70 hover:text-light"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <Search size={16} aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 text-light/50" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search my posts"
              aria-label="Search my posts"
              maxLength={100}
              className="w-full rounded-md border border-field-border bg-field py-2 pl-9 pr-3 text-sm text-light outline-none transition placeholder:text-light/50 focus:border-light/70"
            />
          </div>
        </div>

        {posts.isPending ? (
          <ul aria-label="Loading posts">
            {Array.from({ length: 4 }, (_, i) => (
              <li key={i} className="flex items-center gap-4 border-b border-field-border/60 p-4 last:border-0">
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-2/3 animate-pulse rounded bg-field" />
                  <div className="h-3 w-1/3 animate-pulse rounded bg-field" />
                </div>
              </li>
            ))}
          </ul>
        ) : posts.isError ? (
          <p className="p-6 text-sm text-danger">
            {getErrorMessage(posts.error, "Couldn't load your posts.")}{" "}
            <button type="button" onClick={() => posts.refetch()} className="cursor-pointer underline">
              Try again
            </button>
          </p>
        ) : list.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <h2 className="text-lg font-medium text-light">
              {isFiltered ? "No posts match" : "You haven't written anything yet"}
            </h2>
            <p className="mt-2 text-sm text-muted">
              {isFiltered ? "Try another search or filter." : "Your first story is one click away."}
            </p>
            {!isFiltered && (
              <Link href="/write" className={buttonClass("primary", "md", "mt-6")}>
                Write your first post
              </Link>
            )}
          </div>
        ) : (
          <ul className={posts.isPlaceholderData ? "opacity-60 transition" : ""}>
            {list.map((post) => (
              <PostRow
                key={post._id}
                post={post}
                busy={
                  (toggleStatus.isPending && toggleStatus.variables?._id === post._id) ||
                  (remove.isPending && remove.variables?._id === post._id)
                }
                onToggle={() => toggleStatus.mutate(post)}
                onDelete={() => setDeleting(post)}
              />
            ))}
          </ul>
        )}

        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-field-border p-4 text-sm text-light/80">
            <span>
              {pagination.total} posts · page {pagination.page} of {pagination.totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                aria-label="Previous page"
              >
                <ChevronLeft size={14} aria-hidden />
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage(page + 1)}
                aria-label="Next page"
              >
                <ChevronRight size={14} aria-hidden />
              </Button>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this post?"
        description={`"${deleting?.title ?? ""}" and all of its likes and comments will be removed for good. This can't be undone.`}
        confirmLabel="Delete post"
        loading={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting)}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}

function PostRow({
  post,
  busy,
  onToggle,
  onDelete,
}: {
  post: PostSummary;
  busy: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const isPublished = post.status === "published";
  const iconButton =
    "inline-flex cursor-pointer items-center justify-center rounded-md p-2 text-light/70 transition hover:bg-light/10 hover:text-light disabled:opacity-50";

  return (
    <li className="flex flex-col gap-3 border-b border-field-border/60 p-4 last:border-0 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
              isPublished ? "bg-success/15 text-success" : "bg-field text-light/70"
            }`}
          >
            {isPublished ? "Published" : "Draft"}
          </span>
          <Link
            href={isPublished ? `/posts/${post.slug}` : `/posts/${post.slug}/edit`}
            className="truncate font-medium text-light transition hover:text-light/80"
          >
            {post.title}
          </Link>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
          <span>
            {isPublished ? `Published ${formatDate(post.publishedAt)}` : `Edited ${formatDate(post.updatedAt)}`}
          </span>
          {isPublished && (
            <>
              <span className="inline-flex items-center gap-1">
                <Heart size={12} aria-hidden /> {post.likesCount}
              </span>
              <span className="inline-flex items-center gap-1">
                <MessageCircle size={12} aria-hidden /> {post.commentsCount}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 self-end sm:self-auto">
        {isPublished && (
          <Link href={`/posts/${post.slug}`} className={iconButton} title="View" aria-label={`View ${post.title}`}>
            <ExternalLink size={16} />
          </Link>
        )}
        <Link
          href={`/posts/${post.slug}/edit`}
          className={iconButton}
          title="Edit"
          aria-label={`Edit ${post.title}`}
        >
          <Pencil size={16} />
        </Link>
        <button
          type="button"
          onClick={onToggle}
          disabled={busy}
          className={iconButton}
          title={isPublished ? "Move to drafts" : "Publish"}
          aria-label={isPublished ? `Move ${post.title} to drafts` : `Publish ${post.title}`}
        >
          {isPublished ? <Undo2 size={16} /> : <Upload size={16} />}
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={busy}
          className={`${iconButton} hover:text-danger`}
          title="Delete"
          aria-label={`Delete ${post.title}`}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </li>
  );
}
