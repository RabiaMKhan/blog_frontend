// Server-side reads for the public pages. Cached with "use cache", so visitors don't each hit
// the API (it rate-limits per IP, and every server render shares one IP).
import { cacheLife, cacheTag } from "next/cache";
import type { Post, PostListResponse } from "@/app/utils/types";
import { postCacheTags } from "./cache-tags";

// The server needs a full URL. NEXT_PUBLIC_API_URL may be the relative "/api/v1" proxy path,
// which only works in the browser, so use it only when it's absolute.
const publicUrl = process.env.NEXT_PUBLIC_API_URL;
const SERVER_API_URL =
  process.env.API_URL ??
  (process.env.BACKEND_URL ? `${process.env.BACKEND_URL.replace(/\/+$/, "")}/api/v1` : undefined) ??
  (publicUrl?.startsWith("http") ? publicUrl : undefined) ??
  "http://localhost:8020/api/v1";

export interface FeedQuery {
  page: number;
  tag?: string;
  search?: string;
  author?: string;
}

// Turns raw ?page=&tag=&search=&author= into values the API accepts (it rejects bad ones with 400)
export function parseFeedQuery(params: Record<string, string | string[] | undefined>): FeedQuery {
  const first = (value: string | string[] | undefined) =>
    (Array.isArray(value) ? value[0] : value)?.trim() || undefined;

  const page = Number.parseInt(first(params.page) ?? "1", 10);
  const author = first(params.author);
  return {
    page: Number.isFinite(page) && page > 0 ? Math.min(page, 10_000) : 1,
    tag: first(params.tag)?.toLowerCase().slice(0, 30),
    search: first(params.search)?.slice(0, 100),
    author: author && /^[a-f\d]{24}$/i.test(author) ? author : undefined,
  };
}

export async function getFeed(query: FeedQuery): Promise<PostListResponse> {
  "use cache";
  cacheLife("minutes");
  cacheTag(postCacheTags.feed);

  const params = new URLSearchParams({ page: String(query.page), limit: "9" });
  if (query.tag) params.set("tag", query.tag);
  if (query.search) params.set("search", query.search);
  if (query.author) params.set("author", query.author);

  const res = await fetch(`${SERVER_API_URL}/posts?${params}`);
  // throwing (instead of returning) keeps a failed request out of the cache
  if (!res.ok) throw new Error(`Failed to load posts (${res.status})`);
  return res.json();
}

// null when the post doesn't exist or isn't published
export async function getPublishedPost(slug: string): Promise<Post | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(postCacheTags.feed, postCacheTags.post(slug));

  const res = await fetch(`${SERVER_API_URL}/posts/${encodeURIComponent(slug)}`);
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error(`Failed to load post (${res.status})`);
  const { post } = (await res.json()) as { post: Post };
  return post;
}
