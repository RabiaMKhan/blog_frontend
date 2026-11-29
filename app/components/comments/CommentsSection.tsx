"use client";

import { useState } from "react";
import Link from "next/link";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { MessageCircle } from "lucide-react";
import { toast } from "sonner";
import Button from "@/app/components/Button";
import { getErrorMessage } from "@/app/lib/api/errors";
import { commentsApi, queryKeys } from "@/app/lib/api/posts";
import { useAuth } from "@/app/lib/auth-store";
import { fullName } from "@/app/utils/format";
import type { Comment } from "@/app/utils/types";
import CommentForm from "./CommentForm";
import CommentItem from "./CommentItem";

interface CommentsSectionProps {
  postId: string;
  slug: string;
  postAuthorId?: string;
  // replies included, from the (cached) post
  initialCount: number;
}

export default function CommentsSection({ postId, slug, postAuthorId, initialCount }: CommentsSectionProps) {
  const { status, canWrite } = useAuth();
  const queryClient = useQueryClient();
  const [count, setCount] = useState(initialCount);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const key = queryKeys.comments(postId);

  const comments = useInfiniteQuery({
    queryKey: key,
    queryFn: ({ pageParam }) => commentsApi.list(postId, pageParam),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) =>
      pagination.page < pagination.totalPages ? pagination.page + 1 : undefined,
  });

  const reload = () => queryClient.invalidateQueries({ queryKey: key });

  const addComment = async (content: string, parent?: string) => {
    try {
      await commentsApi.create(postId, content, parent);
      setCount((c) => c + 1);
      setReplyingTo(null);
      await reload();
    } catch (error) {
      toast.error(getErrorMessage(error, "Couldn't post your comment."));
      throw error;
    }
  };

  const handleChanged = (deletedCount?: number) => {
    if (deletedCount) setCount((c) => Math.max(0, c - deletedCount));
    void reload();
  };

  const threads = comments.data?.pages.flatMap((page) => page.comments) ?? [];

  return (
    <section
      aria-labelledby="comments-title"
      className="mx-auto mt-14 w-full max-w-[42rem] scroll-mt-24 border-t border-light/10 pt-10"
    >
      <h2 id="comments-title" className="flex scroll-mt-24 items-center gap-2 text-xl font-semibold text-light">
        <MessageCircle size={20} aria-hidden />
        Comments ({count})
      </h2>

      <div className="mt-6">
        {status === "loading" && <div className="h-24 animate-pulse rounded-md bg-field" />}
        {status === "guest" && (
          <p className="rounded-xl bg-card px-5 py-4 text-sm text-light/70">
            <Link
              href={`/login?next=${encodeURIComponent(`/posts/${slug}`)}`}
              className="text-light underline underline-offset-2 hover:text-muted"
            >
              Log in
            </Link>{" "}
            or{" "}
            <Link href="/register" className="text-light underline underline-offset-2 hover:text-muted">
              create an account
            </Link>{" "}
            to join the conversation.
          </p>
        )}
        {status === "authenticated" && canWrite && (
          <CommentForm submitLabel="Post comment" onSubmit={(content) => addComment(content)} />
        )}
        {status === "authenticated" && !canWrite && (
          <p className="text-sm text-muted">Admin accounts can read comments but can&apos;t write them.</p>
        )}
      </div>

      <div className="mt-8">
        {comments.isPending && (
          <div className="space-y-6" aria-label="Loading comments">
            {Array.from({ length: 2 }, (_, i) => (
              <div key={i} className="flex gap-3">
                <div className="h-9 w-9 animate-pulse rounded-full bg-field" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-32 animate-pulse rounded bg-field" />
                  <div className="h-3 w-full animate-pulse rounded bg-field" />
                </div>
              </div>
            ))}
          </div>
        )}

        {comments.isError && (
          <p className="text-sm text-danger">
            {getErrorMessage(comments.error, "Couldn't load the comments.")}{" "}
            <button type="button" onClick={() => comments.refetch()} className="cursor-pointer underline">
              Try again
            </button>
          </p>
        )}

        {comments.isSuccess && threads.length === 0 && (
          <p className="text-sm text-muted">No comments yet. Start the conversation!</p>
        )}

        <ul className="space-y-7">
          {threads.map((thread) => (
            <CommentThread
              key={thread._id}
              thread={thread}
              postAuthorId={postAuthorId}
              replying={replyingTo === thread._id}
              onReply={() => setReplyingTo(thread._id)}
              onCancelReply={() => setReplyingTo(null)}
              onAddReply={(content) => addComment(content, thread._id)}
              onChanged={handleChanged}
            />
          ))}
        </ul>

        {comments.hasNextPage && (
          <div className="mt-8 flex justify-center">
            <Button
              variant="secondary"
              size="sm"
              loading={comments.isFetchingNextPage}
              onClick={() => comments.fetchNextPage()}
            >
              Load more comments
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}

function CommentThread({
  thread,
  postAuthorId,
  replying,
  onReply,
  onCancelReply,
  onAddReply,
  onChanged,
}: {
  thread: Comment;
  postAuthorId?: string;
  replying: boolean;
  onReply: () => void;
  onCancelReply: () => void;
  onAddReply: (content: string) => Promise<unknown>;
  onChanged: (deletedCount?: number) => void;
}) {
  const replies = thread.replies ?? [];

  return (
    <li>
      <CommentItem comment={thread} postAuthorId={postAuthorId} onReply={onReply} onChanged={onChanged} />

      {(replies.length > 0 || replying) && (
        <div className="ml-4 mt-4 space-y-5 border-l border-field-border pl-4 sm:ml-12">
          {replies.map((reply) => (
            <CommentItem
              key={reply._id}
              comment={reply}
              postAuthorId={postAuthorId}
              // replies stay one level deep: replying to a reply adds to the same thread
              onReply={onReply}
              onChanged={onChanged}
            />
          ))}
          {replying && (
            <CommentForm
              submitLabel="Reply"
              placeholder={`Reply to ${fullName(thread.author)}...`}
              autoFocus
              onSubmit={onAddReply}
              onCancel={onCancelReply}
            />
          )}
        </div>
      )}
    </li>
  );
}
