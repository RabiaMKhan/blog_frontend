"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { getErrorMessage } from "@/app/lib/api/errors";
import { postsApi, queryKeys } from "@/app/lib/api/posts";
import { useAuth } from "@/app/lib/auth-store";

interface LikeState {
  liked: boolean;
  likesCount: number;
}

export default function LikeButton({
  postId,
  slug,
  initialCount,
}: {
  postId: string;
  slug: string;
  initialCount: number;
}) {
  const { status, user, canWrite } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const key = [...queryKeys.post(slug, user?._id), "like"];

  // the page's HTML is cached and shared, so ask the API whether *this* user liked it
  const { data } = useQuery({
    queryKey: key,
    queryFn: async (): Promise<LikeState> => {
      const post = await postsApi.bySlug(slug);
      return { liked: Boolean(post.likedByMe), likesCount: post.likesCount };
    },
    enabled: status === "authenticated",
  });

  const liked = data?.liked ?? false;
  const likesCount = data?.likesCount ?? initialCount;

  const toggle = useMutation({
    mutationFn: (like: boolean) => (like ? postsApi.like(postId) : postsApi.unlike(postId)),
    onMutate: async (like) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<LikeState>(key);
      queryClient.setQueryData<LikeState>(key, {
        liked: like,
        likesCount: Math.max(0, likesCount + (like ? 1 : -1)),
      });
      return { previous };
    },
    onSuccess: (result) => queryClient.setQueryData<LikeState>(key, result),
    onError: (error, _like, context) => {
      queryClient.setQueryData(key, context?.previous);
      toast.error(getErrorMessage(error, "Couldn't update your like. Please try again."));
    },
  });

  const handleClick = () => {
    if (status === "guest") {
      router.push(`/login?next=${encodeURIComponent(`/posts/${slug}`)}`);
      return;
    }
    if (status === "authenticated" && !canWrite) {
      toast.info("Admin accounts can't like posts.");
      return;
    }
    toggle.mutate(!liked);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={status === "loading" || toggle.isPending}
      aria-pressed={liked}
      aria-label={liked ? "Unlike this post" : "Like this post"}
      className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm transition disabled:cursor-default ${
        liked
          ? "border-[#e0628a]/50 bg-[#e0628a]/15 text-[#ff8fb3]"
          : "border-field-border text-light/90 hover:border-light/40 hover:bg-light/5"
      }`}
    >
      <Heart size={16} aria-hidden className={liked ? "fill-current" : ""} />
      <span>
        {likesCount} {likesCount === 1 ? "like" : "likes"}
      </span>
    </button>
  );
}
