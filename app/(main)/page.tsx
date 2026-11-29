import { Suspense } from "react";
import Link from "next/link";
import { FileQuestion, X } from "lucide-react";
import FeedSidebar, { TopicChips } from "@/app/components/FeedSidebar";
import HeroArt from "@/app/components/HeroArt";
import Pagination from "@/app/components/Pagination";
import PostCard from "@/app/components/PostCard";
import PostListItem from "@/app/components/PostListItem";
import SearchBar, { SearchBarFallback } from "@/app/components/SearchBar";
import { buttonClass } from "@/app/components/Button";
import { getFeed, parseFeedQuery, type FeedQuery } from "@/app/lib/server/posts";
import { fullName } from "@/app/utils/format";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <>
      <section className="relative mb-12 overflow-hidden rounded-2xl shadow-2xl shadow-black/40">
        <HeroArt />
        <div className="relative flex flex-col items-center px-6 py-14 text-center sm:py-20">
          <h1 className="text-4xl font-light leading-tight tracking-tight text-light sm:text-6xl">
            Sharing Stories,
            <br />
            Inspiring Minds
          </h1>
          <p className="mt-4 max-w-md font-serif text-base text-light/85 sm:text-lg">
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

  // the newest story gets the big slot on the first, unfiltered page
  const showFeatured = !isFiltered && pagination.page === 1 && posts.length > 0;
  const [featured, ...rest] = posts;
  const listed = showFeatured ? rest : posts;

  const filters = [
    query.tag && { label: query.tag, clear: feedHref(query, { tag: undefined, page: 1 }) },
    query.search && { label: `"${query.search}"`, clear: feedHref(query, { search: undefined, page: 1 }) },
    query.author && { label: `By ${authorName}`, clear: feedHref(query, { author: undefined, page: 1 }) },
  ].filter(Boolean) as { label: string; clear: string }[];

  const heading = query.author
    ? `Stories by ${authorName}`
    : query.tag
      ? `Stories about ${query.tag}`
      : query.search
        ? `Results for "${query.search}"`
        : "Latest stories";

  return (
    <>
      {showFeatured && (
        <section aria-label="Featured story" className="mb-12 border-b border-light/10 pb-12">
          <PostCard post={featured} featured />
        </section>
      )}

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-16">
        <section aria-labelledby="feed-title" className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light/10 pb-4">
            <h2 id="feed-title" className="text-lg font-semibold text-light">
              {heading}
              {isFiltered && (
                <span className="ml-2 text-sm font-normal text-light/50">
                  {pagination.total} {pagination.total === 1 ? "story" : "stories"}
                </span>
              )}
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
                {filters.length > 1 && (
                  <Link href="/" className="text-xs text-light/60 underline underline-offset-2 hover:text-light">
                    Clear all
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* topics move above the list on small screens, where the sidebar is hidden */}
          <div className="mt-6 lg:hidden">
            <TopicChips posts={posts} activeTag={query.tag} />
          </div>

          {posts.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-16 text-center">
              <FileQuestion size={36} className="text-light/40" aria-hidden />
              <h3 className="mt-4 text-lg font-medium text-light">
                {isFiltered ? "No stories match" : "No stories yet"}
              </h3>
              <p className="mt-2 max-w-sm font-serif text-light/60">
                {isFiltered
                  ? "Try a different search or remove a filter."
                  : "Be the first to share a story with the community."}
              </p>
              <Link href={isFiltered ? "/" : "/write"} className={buttonClass("primary", "md", "mt-6")}>
                {isFiltered ? "See all stories" : "Write the first story"}
              </Link>
            </div>
          ) : listed.length === 0 ? (
            <p className="py-10 font-serif text-light/50">That&apos;s the only story so far. More soon!</p>
          ) : (
            <div className="divide-y divide-light/10">
              {listed.map((post) => (
                <PostListItem key={post._id} post={post} />
              ))}
            </div>
          )}

          <Pagination pagination={pagination} hrefFor={(page) => feedHref(query, { page })} />
        </section>

        <aside className="hidden lg:block" aria-label="Sidebar">
          <FeedSidebar posts={posts} activeTag={query.tag} />
        </aside>
      </div>
    </>
  );
}

function FeedSkeleton() {
  return (
    <div aria-label="Loading stories" className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-16">
      <div className="divide-y divide-light/10">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex gap-6 py-8">
            <div className="flex-1 space-y-3">
              <div className="h-3 w-40 animate-pulse rounded bg-card" />
              <div className="h-6 w-4/5 animate-pulse rounded bg-card" />
              <div className="h-3 w-full animate-pulse rounded bg-card" />
              <div className="h-3 w-2/3 animate-pulse rounded bg-card" />
            </div>
            <div className="h-20 w-20 animate-pulse rounded-md bg-card sm:h-28 sm:w-40" />
          </div>
        ))}
      </div>
      <div className="hidden space-y-3 lg:block">
        <div className="h-4 w-32 animate-pulse rounded bg-card" />
        <div className="h-24 animate-pulse rounded-xl bg-card" />
      </div>
    </div>
  );
}
