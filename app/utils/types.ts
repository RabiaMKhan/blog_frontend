import type { ComponentProps } from "react";
import type { z } from "zod";
import type {
  changePasswordSchema,
  commentSchema,
  loginSchema,
  postSchema,
  registerSchema,
  resetPasswordSchema,
  sendCodeSchema,
} from "./validation";

// ---------- Form values and errors ----------

type FieldErrors<T> = Partial<Record<keyof T, string>>;

export type LoginFormValues = z.infer<typeof loginSchema>;
export type LoginFormErrors = FieldErrors<LoginFormValues>;

export type RegisterFormValues = z.infer<typeof registerSchema>;
export type RegisterFormErrors = FieldErrors<RegisterFormValues>;

export type SendCodeFormValues = z.infer<typeof sendCodeSchema>;
export type SendCodeFormErrors = FieldErrors<SendCodeFormValues>;

export type ResetPasswordFormValues = z.input<typeof resetPasswordSchema>;
export type ResetPasswordFormErrors = FieldErrors<ResetPasswordFormValues>;

export type ChangePasswordFormValues = z.input<typeof changePasswordSchema>;
export type ChangePasswordFormErrors = FieldErrors<ChangePasswordFormValues>;

export type PostFormValues = z.input<typeof postSchema>;
export type PostFormErrors = FieldErrors<PostFormValues>;

export type CommentFormValues = z.input<typeof commentSchema>;

// ---------- API data (shapes returned by blog_backend) ----------

export type Role = "user" | "admin";

export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  isVerified: boolean;
  role: Role;
}

// Public author fields sent with posts and comments (never the email)
export interface Author {
  _id: string;
  firstName: string;
  lastName: string;
  profileImg?: unknown;
}

export type PostStatus = "draft" | "published";

// The backend stores the cover as a URL string, or an object from an upload service
export type CoverImage = string | { url?: string } | null;

// Post lists leave out `content`
export interface PostSummary {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  coverImg?: CoverImage;
  // null when the author's account was deleted
  author: Author | null;
  tags: string[];
  status: PostStatus;
  publishedAt?: string;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Post extends PostSummary {
  content: string;
  // only sent by GET /posts/:slug
  likedByMe?: boolean;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PostListResponse {
  posts: PostSummary[];
  pagination: Pagination;
}

export interface Comment {
  _id: string;
  post: string;
  author: Author | null;
  content: string;
  // null for a top-level comment
  parent: string | null;
  createdAt: string;
  updatedAt: string;
  // only on top-level comments from GET /posts/:id/comments
  replies?: Comment[];
}

export interface CommentListResponse {
  comments: Comment[];
  pagination: Pagination;
}

export interface PostInput {
  title: string;
  content: string;
  excerpt: string;
  coverImg: string | null;
  tags: string[];
  status: PostStatus;
}

// ---------- Component props ----------

export interface TextInputProps extends ComponentProps<"input"> {
  label: string;
  error?: string;
  hint?: string;
}

export interface OtpInputProps {
  label: string;
  // One entry per box; "" for an empty box
  value: string[];
  onChange: (value: string[]) => void;
  error?: string;
}
