"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { buttonClass } from "@/app/components/Button";
import PostEditor from "@/app/components/editor/PostEditor";
import { getApiError } from "@/app/lib/api/errors";
import { postsApi, queryKeys } from "@/app/lib/api/posts";
import { useAuth } from "@/app/lib/auth-store";

export default function EditPost({ slug }: { slug: string }) {
  const { user } = useAuth();
  // with a token, the API also returns the author's drafts
  const { data: post, error, isPending } = useQuery({
    queryKey: [...queryKeys.post(slug, user?._id), "edit"],
    queryFn: () => postsApi.bySlug(slug),
    // always load the latest saved version into the editor
    staleTime: 0,
  });

  if (isPending) {
    return (
      <div className="flex items-center justify-center py-20 text-light/80">
        <Loader2 className="mr-2 animate-spin" size={18} aria-hidden /> Loading post...
      </div>
    );
  }

  const notFound = error && getApiError(error).status === 404;
  const notOwner = post && post.author?._id !== user?._id;

  if (error || notOwner) {
    return (
      <div className="flex flex-col items-center rounded-2xl bg-card px-8 py-12 text-center">
        <h2 className="text-xl font-medium text-light">
          {notOwner ? "You can only edit your own posts" : notFound ? "Post not found" : "Couldn't load the post"}
        </h2>
        <p className="mt-2 text-sm text-muted">
          {notOwner || notFound ? "Pick one of your posts to edit instead." : getApiError(error).message}
        </p>
        <Link href="/dashboard" className={buttonClass("primary", "md", "mt-6")}>
          Go to my posts
        </Link>
      </div>
    );
  }

  return <PostEditor post={post} />;
}
