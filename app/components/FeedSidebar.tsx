import Link from "next/link";
import { PenLine } from "lucide-react";
import type { PostSummary } from "@/app/utils/types";
import { buttonClass } from "./Button";

// Topics from the stories on this page, most used first
function topicsFrom(posts: PostSummary[], limit = 12) {
  const counts = new Map<string, number>();
  for (const post of posts) for (const tag of post.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([tag]) => tag);
}

export function TopicChips({ posts, activeTag }: { posts: PostSummary[]; activeTag?: string }) {
  const topics = topicsFrom(posts);
  if (!topics.length) return null;

  return (
    <ul className="flex flex-wrap gap-2" aria-label="Topics">
      {topics.map((tag) => (
        <li key={tag}>
          <Link
            href={tag === activeTag ? "/" : `/?tag=${encodeURIComponent(tag)}`}
            aria-current={tag === activeTag ? "true" : undefined}
            className={`inline-block rounded-full px-3.5 py-1.5 text-sm transition ${
              tag === activeTag
                ? "bg-primary text-light"
                : "bg-card text-light/80 hover:bg-primary/40 hover:text-light"
            }`}
          >
            {tag}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function FeedSidebar({ posts, activeTag }: { posts: PostSummary[]; activeTag?: string }) {
  const hasTopics = posts.some((post) => post.tags.length > 0);

  return (
    <div className="sticky top-24 flex flex-col gap-10">
      {hasTopics && (
        <section aria-labelledby="topics-title">
          <h2 id="topics-title" className="mb-4 text-sm font-semibold text-light">
            Discover topics
          </h2>
          <TopicChips posts={posts} activeTag={activeTag} />
        </section>
      )}

      <section className="rounded-xl bg-card p-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/25 text-light">
          <PenLine size={16} aria-hidden />
        </div>
        <h2 className="mt-4 font-semibold text-light">Write on Blog</h2>
        <p className="mt-1 font-serif text-sm leading-relaxed text-light/65">
          Have a story, a lesson or an idea? Share it with readers who care.
        </p>
        <Link href="/write" className={buttonClass("primary", "sm", "mt-4 py-2")}>
          Start writing
        </Link>
      </section>
    </div>
  );
}
