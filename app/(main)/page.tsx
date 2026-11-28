import { Suspense } from "react";
import Link from "next/link";
import { FileQuestion, X } from "lucide-react";
import HeroArt from "@/app/components/HeroArt";
import Pagination from "@/app/components/Pagination";
import PostCard from "@/app/components/PostCard";
import SearchBar, { SearchBarFallback } from "@/app/components/SearchBar";
import { buttonClass } from "@/app/components/Button";
import { getFeed, parseFeedQuery, type FeedQuery } from "@/app/lib/server/posts";
import { fullName } from "@/app/utils/format";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <>
      <section className="relative mb-10 overflow-hidden rounded-2xl bg-card shadow-2xl shadow-black/30">
        <HeroArt />
        <div className="relative flex flex-col items-center px-6 py-14 text-center sm:py-20">
          <h1 className="text-3xl font-light leading-tight text-light sm:text-5xl">
            Sharing Stories,
            <br />
            Inspiring Minds
          </h1>
          <p className="mt-4 max-w-md text-sm text-light/80 sm:text-base">
            Read what the community is writing, or share a story of your own.
          </p>
          <div className="mt-8 flex w-full justify-center">
            {/* the search box reads ?search=, which needs a Suspense boundary */}
            <Suspense fallback={<SearchBarFallback />}>
              <SearchBar />
            </Suspense>
          </div>
        </div>
      </section>

      <Suspense fallback={<FeedSkeleton />}>
        {searchParams.then((params) => (
          <Feed query={parseFeedQuery(params)} />
        ))}
      </Suspense>
    </>
  );
}

function feedHref(query: FeedQuery, changes: Partial<FeedQuery>) {
  const next = { ...query, ...changes };
  const params = new URLSearchParams();
  if (next.tag) params.set("tag", next.tag);
  if (next.search) params.set("search", next.search);
  if (next.author) params.set("author", next.author);
  if (next.page > 1) params.set("page", String(next.page));
  const qs = params.toString();
  return qs ? `/?${qs}` : "/";
}

async function Feed({ query }: { query: FeedQuery }) {
  const { posts, pagination } = await getFeed(query);
  const isFiltered = Boolean(query.tag || query.search || query.author);
  const authorName = query.author && posts[0]?.author ? fullName(posts[0].author) : "this author";

  const filters = [
    query.tag && { label: `#${query.tag}`, clear: feedHref(query, { tag: undefined, page: 1 }) },
    query.search && { label: `"${query.search}"`, clear: feedHref(query, { search: undefined, page: 1 }) },
    query.author && { label: `By ${authorName}`, clear: feedHref(query, { author: undefined, page: 1 }) },
  ].filter(Boolean) as { label: string; clear: string }[];

  return (
    <section aria-labelledby="feed-title">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 id="feed-title" className="text-xl font-medium text-light">
          {isFiltered ? `${pagination.total} ${pagination.total === 1 ? "post" : "posts"} found` : "Latest posts"}
        </h2>
        {filters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {filters.map((filter) => (
              <Link
                key={filter.label}
                href={filter.clear}
                aria-label={`Remove filter ${filter.label}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs text-light transition hover:bg-field"
              >
                {filter.label} <X size={12} aria-hidden />
              </Link>
            ))}
            <Link href="/" className="text-xs text-light/70 underline underline-offset-2 hover:text-light">
              Clear all
            </Link>
          </div>
        )}
      </div>

      {posts.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl bg-card px-6 py-16 text-center">
          <FileQuestion size={36} className="text-muted" aria-hidden />
          <h3 className="mt-4 text-lg font-medium text-light">
            {isFiltered ? "No posts match these filters" : "No posts yet"}
          </h3>
          <p className="mt-2 max-w-sm text-sm text-muted">
            {isFiltered
              ? "Try a different search or remove a filter."
              : "Be the first to share a story with the community."}
          </p>
          <Link href={isFiltered ? "/" : "/write"} className={buttonClass("primary", "md", "mt-6")}>
            {isFiltered ? "See all posts" : "Write the first post"}
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, index) => (
            <PostCard
              key={post._id}
              post={post}
              featured={index === 0 && pagination.page === 1 && !isFiltered}
            />
          ))}
        </div>
      )}

      <Pagination pagination={pagination} hrefFor={(page) => feedHref(query, { page })} />
    </section>
  );
}

function FeedSkeleton() {
  return (
    <div aria-label="Loading posts" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-xl bg-card">
          <div className="aspect-video animate-pulse bg-field" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-20 animate-pulse rounded bg-field" />
            <div className="h-5 w-4/5 animate-pulse rounded bg-field" />
            <div className="h-3 w-full animate-pulse rounded bg-field" />
            <div className="h-3 w-2/3 animate-pulse rounded bg-field" />
          </div>
        </div>
      ))}
    </div>
  );
}
