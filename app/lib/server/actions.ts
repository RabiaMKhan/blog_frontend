"use server";

import { updateTag } from "next/cache";
import { postCacheTags } from "./cache-tags";

// Called after a post is created, edited, published or deleted in the browser, so the next
// server render of the feed and the post page shows the change instead of cached data.
// Anyone can call a Server Action, so it only expires caches and checks its input.
export async function refreshPostCache(slugs: string[] = []) {
  updateTag(postCacheTags.feed);
  for (const slug of slugs.slice(0, 2)) {
    if (typeof slug === "string" && /^[a-z0-9-]{1,100}$/.test(slug)) {
      updateTag(postCacheTags.post(slug));
    }
  }
}
