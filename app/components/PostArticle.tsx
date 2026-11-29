import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Post } from "@/app/utils/types";
import { formatDate, fullName, getCoverUrl, markdownToPlainText, readingTime } from "@/app/utils/format";
import Avatar from "./Avatar";
import CoverImage from "./CoverImage";
import Markdown from "./Markdown";

interface PostArticleProps {
  post: Post;
  // e.g. Edit / Delete for the author
  ownerActions?: ReactNode;
  // like, comments and share; shown under the header and again after the text
  actionBar?: ReactNode;
}

// The excerpt reads as a subtitle, unless it was cut from the start of the post (then it repeats)
function subtitleOf(post: Post) {
  const excerpt = post.excerpt?.replace(/\.\.\.$/, "").trim();
  if (!excerpt) return null;
  return markdownToPlainText(post.content).startsWith(excerpt) ? null : post.excerpt;
}

const column = "mx-auto w-full max-w-[42rem]";

export default function PostArticle({ post, ownerActions, actionBar }: PostArticleProps) {
  const { author } = post;
  const subtitle = subtitleOf(post);
  const hasCover = Boolean(getCoverUrl(post.coverImg));

  return (
    <article>
      <header className={column}>
        {post.tags.length > 0 && (
          <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold uppercase tracking-[0.12em]" aria-label="Tags">
            {post.tags.map((tag) => (
              <li key={tag}>
                <Link href={`/?tag=${encodeURIComponent(tag)}`} className="text-[#cbbcf5] hover:text-light">
                  {tag}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <h1 className="mt-4 text-4xl font-bold leading-[1.15] tracking-tight text-light sm:text-5xl">{post.title}</h1>
        {subtitle && <p className="mt-4 font-serif text-xl leading-relaxed text-light/65">{subtitle}</p>}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Avatar person={author} size="lg" />
            <div>
              {author ? (
                <Link href={`/?author=${author._id}`} className="font-medium text-light hover:text-light/80">
                  {fullName(author)}
                </Link>
              ) : (
                <span className="font-medium text-light">{fullName(null)}</span>
              )}
              <p className="text-sm text-light/50">
                {readingTime(post.content)}
                {post.publishedAt && (
                  <>
                    {" · "}
                    <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                  </>
                )}
              </p>
            </div>
          </div>
          {ownerActions}
        </div>

        {actionBar && <div className="mt-8 border-y border-light/10 py-2">{actionBar}</div>}
      </header>

      {hasCover && (
        <figure className="mx-auto mt-10 w-full max-w-4xl overflow-hidden rounded-xl bg-field">
          <div className="aspect-[2/1]">
            <CoverImage cover={post.coverImg} alt="" />
          </div>
        </figure>
      )}

      <div className={`${column} mt-10`}>
        <Markdown>{post.content}</Markdown>
      </div>

      <footer className={`${column} mt-12`}>
        {post.tags.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Tags">
            {post.tags.map((tag) => (
              <li key={tag}>
                <Link
                  href={`/?tag=${encodeURIComponent(tag)}`}
                  className="inline-block rounded-full bg-card px-3.5 py-1.5 text-sm text-light/80 transition hover:bg-primary/40 hover:text-light"
                >
                  {tag}
                </Link>
              </li>
            ))}
          </ul>
        )}

        {actionBar && <div className="mt-6 border-y border-light/10 py-2">{actionBar}</div>}

        {author && (
          <div className="mt-10 flex items-start gap-4 rounded-xl bg-card p-6">
            <Avatar person={author} size="lg" />
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-light/50">Written by</p>
              <p className="mt-0.5 text-lg font-semibold text-light">{fullName(author)}</p>
              <Link
                href={`/?author=${author._id}`}
                className="mt-2 inline-flex items-center gap-1 text-sm text-[#cbbcf5] transition hover:text-light"
              >
                More stories by {author.firstName} <ArrowRight size={14} aria-hidden />
              </Link>
            </div>
          </div>
        )}
      </footer>
    </article>
  );
}
