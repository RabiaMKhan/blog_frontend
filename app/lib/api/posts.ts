"use client";

import { api } from "./client";
import type {
  Comment,
  CommentListResponse,
  Post,
  PostInput,
  PostListResponse,
  PostStatus,
} from "@/app/utils/types";

export interface MyPostsQuery {
  page: number;
  status?: PostStatus;
  search?: string;
}

export const postsApi = {
  // the logged-in user's posts, drafts included
  mine: ({ page, status, search }: MyPostsQuery) =>
    api
      .get<PostListResponse>("/posts/me", {
        params: { page, limit: 10, status, search: search || undefined },
      })
      .then((r) => r.data),

  // with a token, drafts are returned to their author and likedByMe is set
  bySlug: (slug: string) =>
    api.get<{ post: Post }>(`/posts/${encodeURIComponent(slug)}`).then((r) => r.data.post),

  create: (input: PostInput) =>
    api.post<{ message: string; post: Post }>("/posts", input).then((r) => r.data),

  update: (id: string, input: Partial<PostInput>) =>
    api.patch<{ message: string; post: Post }>(`/posts/${id}`, input).then((r) => r.data),

  remove: (id: string) => api.delete<{ message: string }>(`/posts/${id}`).then((r) => r.data),

  like: (id: string) =>
    api.post<{ liked: boolean; likesCount: number }>(`/posts/${id}/like`).then((r) => r.data),

  unlike: (id: string) =>
    api.delete<{ liked: boolean; likesCount: number }>(`/posts/${id}/like`).then((r) => r.data),
};

export const commentsApi = {
  list: (postId: string, page: number) =>
    api
      .get<CommentListResponse>(`/posts/${postId}/comments`, { params: { page, limit: 10 } })
      .then((r) => r.data),

  // send parent to reply; the backend files replies under the top-level comment
  create: (postId: string, content: string, parent?: string | null) =>
    api
      .post<{ comment: Comment }>(`/posts/${postId}/comments`, { content, parent: parent ?? null })
      .then((r) => r.data.comment),

  update: (id: string, content: string) =>
    api.patch<{ comment: Comment }>(`/comments/${id}`, { content }).then((r) => r.data.comment),

  // also deletes the replies of a top-level comment
  remove: (id: string) =>
    api.delete<{ deletedCount: number }>(`/comments/${id}`).then((r) => r.data),
};

// TanStack Query keys in one place, so mutations invalidate the right lists
export const queryKeys = {
  myPosts: (query?: MyPostsQuery) => (query ? ["my-posts", query] : ["my-posts"]) as readonly unknown[],
  post: (slug: string, userId?: string) => ["post", slug, userId ?? "guest"] as const,
  comments: (postId: string) => ["comments", postId] as const,
};
