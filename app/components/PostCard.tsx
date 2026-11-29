import Link from "next/link";
import type { PostSummary } from "@/app/utils/types";
import { formatDate, fullName } from "@/app/utils/format";
import Avatar from "./Avatar";
import CoverImage from "./CoverImage";

// Featured story on the home page, or a compact card in "More stories"
export default function PostCard({ post, featured = false }: { post: PostSummary; featured?: boolean }) {
  const href = `/posts/${post.slug}`;
  const [firstTag] = post.tags;

  return (
    <article
      className={`group flex flex-col ${featured ? "gap-6 md:flex-row md:items-center md:gap-10" : "gap-4"}`}
    >
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden
        className={`block aspect-video overflow-hidden rounded-xl bg-field ${featured ? "md:w-[55%] md:shrink-0" : ""}`}
      >
        <CoverImage cover={post.coverImg} alt="" className="transition duration-500 group-hover:scale-[1.03]" />
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider">
          {featured && <span className="text-[#cbbcf5]">Featured</span>}
          {featured && firstTag && <span className="text-light/30">·</span>}
          {firstTag && (
            <Link href={`/?tag=${encodeURIComponent(firstTag)}`} className="text-light/55 hover:text-light">
              {firstTag}
            </Link>
          )}
        </div>

        <h2
          className={`mt-2 font-bold tracking-tight text-light ${
            featured ? "text-2xl leading-tight sm:text-4xl" : "line-clamp-2 text-lg leading-snug"
          }`}
        >
          <Link href={href} className="transition group-hover:text-[#cbbcf5]">
            {post.title}
          </Link>
        </h2>

        {post.excerpt && (
          <p
            className={`mt-3 font-serif leading-relaxed text-light/65 ${
              featured ? "line-clamp-3 text-lg" : "line-clamp-2 text-[0.95rem]"
            }`}
          >
            {post.excerpt}
          </p>
        )}

        <div className="mt-4 flex items-center gap-2 text-sm">
          <Avatar person={post.author} size="sm" />
          <span className="truncate text-light/85">{fullName(post.author)}</span>
          <span aria-hidden className="text-light/30">
            ·
          </span>
          <time dateTime={post.publishedAt} className="shrink-0 text-light/50">
            {formatDate(post.publishedAt)}
          </time>
        </div>
      </div>
    </article>
  );
}
