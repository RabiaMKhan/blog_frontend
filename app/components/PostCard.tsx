import Link from "next/link";
import { Heart, MessageCircle } from "lucide-react";
import type { PostSummary } from "@/app/utils/types";
import { formatDate, fullName } from "@/app/utils/format";
import Avatar from "./Avatar";
import CoverImage from "./CoverImage";
import TagList from "./TagList";

export default function PostCard({ post, featured = false }: { post: PostSummary; featured?: boolean }) {
  const href = `/posts/${post.slug}`;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-xl bg-card shadow-lg shadow-black/20 transition hover:shadow-black/40 ${
        featured ? "md:col-span-2 md:flex-row lg:col-span-3" : ""
      }`}
    >
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden
        className={`block aspect-video overflow-hidden bg-field ${featured ? "md:aspect-auto md:w-3/5" : ""}`}
      >
        <CoverImage
          cover={post.coverImg}
          alt=""
          className="transition duration-500 group-hover:scale-[1.03]"
        />
      </Link>

      <div className={`flex flex-1 flex-col p-5 ${featured ? "md:p-8" : ""}`}>
        {featured && (
          <span className="mb-3 w-fit rounded-full bg-primary/25 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-light">
            Latest
          </span>
        )}
        <TagList tags={post.tags} limit={3} />

        <h2
          className={`mt-2 font-medium text-light ${
            featured ? "text-2xl leading-snug md:text-3xl" : "line-clamp-2 text-lg leading-snug"
          }`}
        >
          <Link href={href} className="transition hover:text-light/80">
            {post.title}
          </Link>
        </h2>

        {post.excerpt && (
          <p
            className={`mt-2 text-sm leading-relaxed text-muted ${featured ? "line-clamp-4 md:text-base" : "line-clamp-3"}`}
          >
            {post.excerpt}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-5 text-xs text-muted">
          <div className="flex min-w-0 items-center gap-2">
            <Avatar person={post.author} size="sm" />
            <div className="min-w-0">
              {post.author ? (
                <Link
                  href={`/?author=${post.author._id}`}
                  className="block truncate text-light/90 transition hover:text-light"
                >
                  {fullName(post.author)}
                </Link>
              ) : (
                <span className="block truncate">{fullName(null)}</span>
              )}
              <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-3">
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
      </div>
    </article>
  );
}
