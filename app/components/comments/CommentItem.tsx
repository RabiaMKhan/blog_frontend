"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { MessageSquareReply, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Avatar from "@/app/components/Avatar";
import ConfirmDialog from "@/app/components/ConfirmDialog";
import { getErrorMessage } from "@/app/lib/api/errors";
import { commentsApi } from "@/app/lib/api/posts";
import { useAuth } from "@/app/lib/auth-store";
import { fullName, timeAgo } from "@/app/utils/format";
import type { Comment } from "@/app/utils/types";
import CommentForm from "./CommentForm";

const actionClass =
  "inline-flex cursor-pointer items-center gap-1 text-xs text-muted transition hover:text-light";

interface CommentItemProps {
  comment: Comment;
  postAuthorId?: string;
  onReply?: () => void;
  // called after an edit or delete, so the list can reload
  onChanged: (deletedCount?: number) => void;
}

export default function CommentItem({ comment, postAuthorId, onReply, onChanged }: CommentItemProps) {
  const { user, canWrite } = useAuth();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const isOwn = Boolean(user && comment.author && user._id === comment.author._id);
  // the post's author can remove any comment on it
  const canDelete = isOwn || Boolean(user && postAuthorId && user._id === postAuthorId);
  const edited = new Date(comment.updatedAt).getTime() - new Date(comment.createdAt).getTime() > 1000;
  const isTopLevel = !comment.parent;

  const update = useMutation({
    mutationFn: (content: string) => commentsApi.update(comment._id, content),
    onSuccess: () => {
      setEditing(false);
      onChanged();
    },
    onError: (error) => toast.error(getErrorMessage(error, "Couldn't save your comment.")),
  });

  const remove = useMutation({
    mutationFn: () => commentsApi.remove(comment._id),
    onSuccess: ({ deletedCount }) => {
      setConfirming(false);
      toast.success("Comment deleted.");
      onChanged(deletedCount);
    },
    onError: (error) => {
      setConfirming(false);
      toast.error(getErrorMessage(error, "Couldn't delete the comment."));
    },
  });

  return (
    <div className="flex gap-3">
      <Avatar person={comment.author} size={isTopLevel ? "md" : "sm"} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 text-sm">
          <span className="font-medium text-light">{fullName(comment.author)}</span>
          {comment.author && comment.author._id === postAuthorId && (
            <span className="rounded bg-primary/30 px-1.5 py-px text-[10px] uppercase tracking-wide text-light">
              Author
            </span>
          )}
          <time dateTime={comment.createdAt} className="text-xs text-muted">
            {timeAgo(comment.createdAt)}
            {edited && " · edited"}
          </time>
        </div>

        {editing ? (
          <div className="mt-2">
            <CommentForm
              initialValue={comment.content}
              submitLabel="Save"
              autoFocus
              onSubmit={(content) => update.mutateAsync(content)}
              onCancel={() => setEditing(false)}
            />
          </div>
        ) : (
          <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-light/85">
            {comment.content}
          </p>
        )}

        {!editing && (canWrite || canDelete) && (
          <div className="mt-2 flex gap-4">
            {canWrite && onReply && (
              <button type="button" onClick={onReply} className={actionClass}>
                <MessageSquareReply size={13} aria-hidden /> Reply
              </button>
            )}
            {isOwn && (
              <button type="button" onClick={() => setEditing(true)} className={actionClass}>
                <Pencil size={13} aria-hidden /> Edit
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className={`${actionClass} hover:text-danger`}
              >
                <Trash2 size={13} aria-hidden /> Delete
              </button>
            )}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirming}
        title="Delete this comment?"
        description={
          isTopLevel && comment.replies?.length
            ? `Its ${comment.replies.length} ${comment.replies.length === 1 ? "reply" : "replies"} will be deleted too. This can't be undone.`
            : "This can't be undone."
        }
        confirmLabel="Delete comment"
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
}
