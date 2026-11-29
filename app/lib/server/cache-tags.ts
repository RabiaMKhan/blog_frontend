// Tags on the cached server reads. Shared by the readers and the action that expires them.
export const postCacheTags = {
  feed: "posts",
  post: (slug: string) => `post:${slug}`,
};
