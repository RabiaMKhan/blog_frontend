import Link from "next/link";
import { Heart, MessageCircle } from "lucide-react";
import type { PostSummary } from "@/app/utils/types";
import { formatDate, fullName, getCoverUrl } from "@/app/utils/format";
import Avatar from "./Avatar";
import CoverImage from "./CoverImage";

// One story in the feed: author line, title, excerpt, meta, and a thumbnail when there's a cover
export default function PostListItem({ post }: { post: PostSummary }) {
  const href = `/posts/${post.slug}`;
  const hasCover = Boolean(getCoverUrl(post.coverImg));
  const [firstTag] = post.tags;

  return (
    <article className="group flex gap-5 py-8 sm:gap-8">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-sm">
          <Avatar person={post.author} size="sm" />
          {post.author ? (
            <Link
              href={`/?author=${post.author._id}`}
              className="truncate font-medium text-light/90 transition hover:text-light"
            >
              {fullName(post.author)}
            </Link>
          ) : (
            <span className="truncate text-light/70">{fullName(null)}</span>
          )}
          <span aria-hidden className="text-light/30">
            ·
          </span>
          <time dateTime={post.publishedAt} className="shrink-0 text-light/50">
            {formatDate(post.publishedAt)}
          </time>
        </div>

        <h2 className="mt-3 text-xl font-bold leading-snug tracking-tight text-light sm:text-2xl">
          <Link href={href} className="transition group-hover:text-[#cbbcf5]">
            {post.title}
          </Link>
        </h2>

        {post.excerpt && (
          <p className="mt-2 line-clamp-2 font-serif text-base leading-relaxed text-light/65 sm:line-clamp-3 sm:text-[1.05rem]">
            {post.excerpt}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-light/50">
          {firstTag && (
            <Link
              href={`/?tag=${encodeURIComponent(firstTag)}`}
              className="rounded-full bg-card px-2.5 py-1 text-light/75 transition hover:bg-primary/40 hover:text-light"
            >
              {firstTag}
            </Link>
          )}
          <span className="inline-flex items-center gap-1" title="Likes">
            <Heart size={14} aria-hidden />
            <span className="sr-only">Likes:</span> {post.likesCount}
          </span>
          <span className="inline-flex items-center gap-1" title="Comments">
            <MessageCircle size={14} aria-hidden />
            <span className="sr-only">Comments:</span> {post.commentsCount}
          </span>
        </div>
      </div>

      {hasCover && (
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden
          className="mt-8 block h-20 w-20 shrink-0 overflow-hidden rounded-md bg-field sm:h-28 sm:w-40"
        >
          <CoverImage cover={post.coverImg} alt="" className="transition duration-500 group-hover:scale-105" />
        </Link>
      )}
    </article>
  );
}
