import type { Author, CoverImage } from "./types";
import { isHttpUrl } from "./validation";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function formatDate(value?: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : dateFormat.format(date);
}

const relativeFormat = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 60 * 60],
  ["month", 30 * 24 * 60 * 60],
  ["week", 7 * 24 * 60 * 60],
  ["day", 24 * 60 * 60],
  ["hour", 60 * 60],
  ["minute", 60],
];

// "3 hours ago", "yesterday", "just now". Reads the current time, so use it in client-only UI.
export function timeAgo(value: string): string {
  const seconds = (new Date(value).getTime() - Date.now()) / 1000;
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return relativeFormat.format(Math.round(seconds / size), unit);
  }
  return "just now";
}

export function readingTime(markdown: string): string {
  const words = markdownToPlainText(markdown).split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}

export function fullName(person?: Pick<Author, "firstName" | "lastName"> | null): string {
  if (!person) return "Deleted user";
  return `${person.firstName} ${person.lastName}`.trim();
}

export function initials(person?: Pick<Author, "firstName" | "lastName"> | null): string {
  if (!person) return "?";
  return `${person.firstName?.[0] ?? ""}${person.lastName?.[0] ?? ""}`.toUpperCase() || "?";
}

// Only http(s) links are shown, so a stored "javascript:" or "data:" value is never rendered
export function getCoverUrl(cover?: CoverImage): string | null {
  const url = typeof cover === "string" ? cover : cover?.url;
  return url && isHttpUrl(url) ? url : null;
}

// Plain text from Markdown, for excerpts and reading time
export function markdownToPlainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ") // code blocks
    .replace(/`([^`]*)`/g, "$1") // inline code
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1") // images -> alt text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links -> link text
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "") // headings, quotes, list markers
    .replace(/(\*\*|__|\*|_|~~)(.*?)\1/g, "$2") // bold, italic, strikethrough
    .replace(/^\s*([-*_]\s*){3,}$/gm, " ") // horizontal rules
    .replace(/<[^>]*>/g, " ") // stray HTML
    .replace(/\s+/g, " ")
    .trim();
}

// First ~160 characters as plain text, cut at a word boundary
export function makeExcerpt(markdown: string, length = 160): string {
  const text = markdownToPlainText(markdown);
  if (text.length <= length) return text;
  const cut = text.lastIndexOf(" ", length);
  return `${text.slice(0, cut > 0 ? cut : length)}...`;
}

// Only same-site paths, so ?next=https://evil.example can't send users off the site
export function safeRedirectPath(path: string | null | undefined, fallback = "/"): string {
  if (!path || !path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) {
    return fallback;
  }
  return path;
}

// Reads a query param inside event handlers, without useSearchParams (which needs Suspense)
export function getSearchParam(name: string): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(name);
}
