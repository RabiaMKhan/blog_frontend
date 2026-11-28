import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle } from "lucide-react";
import LikeButton from "@/app/components/LikeButton";
import PostArticle from "@/app/components/PostArticle";
import PostOwnerActions from "@/app/components/PostOwnerActions";
import CommentsSection from "@/app/components/comments/CommentsSection";
import { getPublishedPost } from "@/app/lib/server/posts";
import { fullName, getCoverUrl } from "@/app/utils/format";

export async function generateMetadata({ params }: PageProps<"/posts/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) return { title: "Post not found" };

  const cover = getCoverUrl(post.coverImg);
  return {
    title: post.title,
    description: post.excerpt,
    authors: post.author ? [{ name: fullName(post.author) }] : undefined,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt,
      tags: post.tags,
      images: cover ? [cover] : undefined,
    },
  };
}

export default function PostPage({ params }: PageProps<"/posts/[slug]">) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-light/80 transition hover:text-light"
      >
        <ArrowLeft size={16} aria-hidden /> All posts
      </Link>

      <Suspense fallback={<PostSkeleton />}>
        {params.then(({ slug }) => (
          <PostContent slug={slug} />
        ))}
      </Suspense>
    </div>
  );
}

async function PostContent({ slug }: { slug: string }) {
  const post = await getPublishedPost(slug);
  if (!post) notFound();

  return (
    <>
      <PostArticle
        title={post.title}
        content={post.content}
        coverImg={post.coverImg}
        tags={post.tags}
        author={post.author}
        publishedAt={post.publishedAt}
        actions={<PostOwnerActions postId={post._id} slug={post.slug} authorId={post.author?._id} />}
        footer={
          <div className="flex flex-wrap items-center gap-3">
            <LikeButton postId={post._id} slug={post.slug} initialCount={post.likesCount} />
            <a
              href="#comments-title"
              className="inline-flex items-center gap-2 rounded-full border border-field-border px-4 py-2 text-sm text-light/90 transition hover:border-light/40 hover:bg-light/5"
            >
              <MessageCircle size={16} aria-hidden /> Comments
            </a>
          </div>
        }
      />
      <CommentsSection
        postId={post._id}
        slug={post.slug}
        postAuthorId={post.author?._id}
        initialCount={post.commentsCount}
      />
    </>
  );
}

function PostSkeleton() {
  return (
    <div aria-label="Loading post" className="rounded-2xl bg-card px-5 py-10 sm:px-10">
      <div className="h-3 w-24 animate-pulse rounded bg-field" />
      <div className="mt-5 h-9 w-4/5 animate-pulse rounded bg-field" />
      <div className="mt-6 flex items-center gap-3">
        <div className="h-11 w-11 animate-pulse rounded-full bg-field" />
        <div className="h-3 w-40 animate-pulse rounded bg-field" />
      </div>
      <div className="mt-10 space-y-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-3 animate-pulse rounded bg-field" style={{ width: `${95 - i * 7}%` }} />
        ))}
      </div>
    </div>
  );
}
