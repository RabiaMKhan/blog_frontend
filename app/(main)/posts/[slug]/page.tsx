import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle } from "lucide-react";
import LikeButton from "@/app/components/LikeButton";
import PostArticle from "@/app/components/PostArticle";
import PostCard from "@/app/components/PostCard";
import PostOwnerActions from "@/app/components/PostOwnerActions";
import ReadingProgress from "@/app/components/ReadingProgress";
import ShareButton from "@/app/components/ShareButton";
import CommentsSection from "@/app/components/comments/CommentsSection";
import { getFeed, getPublishedPost } from "@/app/lib/server/posts";
import { fullName, getCoverUrl } from "@/app/utils/format";
import type { Post } from "@/app/utils/types";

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
    <>
      <ReadingProgress />
      <div className="mx-auto mb-8 w-full max-w-[42rem]">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-light/60 transition hover:text-light">
          <ArrowLeft size={16} aria-hidden /> All stories
        </Link>
      </div>

      <Suspense fallback={<PostSkeleton />}>
        {params.then(({ slug }) => (
          <PostContent slug={slug} />
        ))}
      </Suspense>
    </>
  );
}

function ActionBar({ post }: { post: Post }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-1">
        <LikeButton postId={post._id} slug={post.slug} initialCount={post.likesCount} />
        <a
          href="#comments-title"
          aria-label="Go to comments"
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-light/70 transition hover:bg-light/5 hover:text-light"
        >
          <MessageCircle size={17} aria-hidden /> {post.commentsCount}
        </a>
      </div>
      <ShareButton title={post.title} />
    </div>
  );
}

async function PostContent({ slug }: { slug: string }) {
  const post = await getPublishedPost(slug);
  if (!post) notFound();

  return (
    <>
      <PostArticle
        post={post}
        ownerActions={<PostOwnerActions postId={post._id} slug={post.slug} authorId={post.author?._id} />}
        actionBar={<ActionBar post={post} />}
      />
      <CommentsSection
        postId={post._id}
        slug={post.slug}
        postAuthorId={post.author?._id}
        initialCount={post.commentsCount}
      />
      <MoreStories currentId={post._id} />
    </>
  );
}

// The latest other stories, from the same cached feed the home page uses
async function MoreStories({ currentId }: { currentId: string }) {
  const { posts } = await getFeed({ page: 1 });
  const others = posts.filter((post) => post._id !== currentId).slice(0, 3);
  if (!others.length) return null;

  return (
    <section aria-labelledby="more-title" className="mt-20 border-t border-light/10 pt-12">
      <div className="mb-8 flex items-center justify-between">
        <h2 id="more-title" className="text-xl font-semibold text-light">
          More stories
        </h2>
        <Link href="/" className="text-sm text-[#cbbcf5] hover:text-light">
          See all
        </Link>
      </div>
      <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {others.map((post) => (
          <PostCard key={post._id} post={post} />
        ))}
      </div>
    </section>
  );
}

function PostSkeleton() {
  return (
    <div aria-label="Loading story" className="mx-auto w-full max-w-[42rem]">
      <div className="h-3 w-24 animate-pulse rounded bg-card" />
      <div className="mt-5 h-10 w-4/5 animate-pulse rounded bg-card" />
      <div className="mt-3 h-10 w-3/5 animate-pulse rounded bg-card" />
      <div className="mt-8 flex items-center gap-3">
        <div className="h-11 w-11 animate-pulse rounded-full bg-card" />
        <div className="h-3 w-40 animate-pulse rounded bg-card" />
      </div>
      <div className="mt-12 space-y-4">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="h-3.5 animate-pulse rounded bg-card" style={{ width: `${96 - i * 6}%` }} />
        ))}
      </div>
    </div>
  );
}
