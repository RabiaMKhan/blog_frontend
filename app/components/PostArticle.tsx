import type { ReactNode } from "react";
import Link from "next/link";
import type { CoverImage as CoverValue, Author } from "@/app/utils/types";
import { formatDate, fullName, getCoverUrl, readingTime } from "@/app/utils/format";
import Avatar from "./Avatar";
import CoverImage from "./CoverImage";
import Markdown from "./Markdown";
import TagList from "./TagList";

interface PostArticleProps {
  title: string;
  content: string;
  coverImg?: CoverValue;
  tags: string[];
  author: Author | null;
  publishedAt?: string;
  // e.g. Edit / Delete for the author
  actions?: ReactNode;
  // like button and comment count under the text
  footer?: ReactNode;
}

// The post itself. Rendered on the server for the public page, and in the editor's preview.
export default function PostArticle({
  title,
  content,
  coverImg,
  tags,
  author,
  publishedAt,
  actions,
  footer,
}: PostArticleProps) {
  const hasCover = Boolean(getCoverUrl(coverImg));

  return (
    <article className="overflow-hidden rounded-2xl bg-card shadow-2xl shadow-black/30">
      {hasCover && (
        <div className="aspect-[2/1] max-h-[26rem] w-full overflow-hidden bg-field">
          <CoverImage cover={coverImg} alt="" />
        </div>
      )}

      <div className="px-5 py-8 sm:px-10 sm:py-10">
        <TagList tags={tags} />
        <h1 className="mt-4 text-3xl font-medium leading-tight text-light sm:text-4xl">{title}</h1>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-field-border pb-6">
          <div className="flex items-center gap-3">
            <Avatar person={author} size="lg" />
            <div className="text-sm">
              {author ? (
                <Link href={`/?author=${author._id}`} className="font-medium text-light hover:text-light/80">
                  {fullName(author)}
                </Link>
              ) : (
                <span className="font-medium text-light">{fullName(null)}</span>
              )}
              <p className="text-xs text-muted">
                {publishedAt ? (
                  <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
                ) : (
                  "Not published yet"
                )}
                {" · "}
                {readingTime(content)}
              </p>
            </div>
          </div>
          {actions}
        </div>

        <div className="mt-8">
          <Markdown>{content}</Markdown>
        </div>

        {footer && <div className="mt-10 border-t border-field-border pt-6">{footer}</div>}
      </div>
    </article>
  );
}
