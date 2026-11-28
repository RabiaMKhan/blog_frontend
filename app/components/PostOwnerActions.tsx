"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { getErrorMessage } from "@/app/lib/api/errors";
import { postsApi, queryKeys } from "@/app/lib/api/posts";
import { useAuth } from "@/app/lib/auth-store";
import { refreshPostCache } from "@/app/lib/server/actions";
import Button, { buttonClass } from "./Button";
import ConfirmDialog from "./ConfirmDialog";

// Edit and Delete, shown only to the post's author
export default function PostOwnerActions({
  postId,
  slug,
  authorId,
}: {
  postId: string;
  slug: string;
  authorId?: string;
}) {
  const { user } = useAuth();
  const [confirming, setConfirming] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();

  const remove = useMutation({
    mutationFn: () => postsApi.remove(postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.myPosts() });
      toast.success("Post deleted.");
      // leave first: expiring the cache refreshes the current page, which no longer exists
      router.push("/dashboard");
      void refreshPostCache([slug]);
    },
    onError: (error) => {
      setConfirming(false);
      toast.error(getErrorMessage(error, "Couldn't delete the post."));
    },
  });

  if (!user || !authorId || user._id !== authorId) return null;

  return (
    <div className="flex gap-2">
      <Link href={`/posts/${slug}/edit`} className={buttonClass("secondary", "sm")}>
        <Pencil size={14} aria-hidden /> Edit
      </Link>
      <Button variant="ghost" size="sm" onClick={() => setConfirming(true)} className="hover:text-danger">
        <Trash2 size={14} aria-hidden /> Delete
      </Button>
      <ConfirmDialog
        open={confirming}
        title="Delete this post?"
        description="The post, its likes and all of its comments will be removed for good. This can't be undone."
        confirmLabel="Delete post"
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
}
