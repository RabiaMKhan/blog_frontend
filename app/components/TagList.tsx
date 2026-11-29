import Link from "next/link";

export default function TagList({ tags, limit }: { tags: string[]; limit?: number }) {
  if (!tags?.length) return null;
  const shown = limit ? tags.slice(0, limit) : tags;

  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
      {shown.map((tag) => (
        <li key={tag}>
          <Link
            href={`/?tag=${encodeURIComponent(tag)}`}
            className="inline-block rounded-full bg-field px-2.5 py-0.5 text-[11px] text-light/80 transition hover:bg-primary/40 hover:text-light"
          >
            #{tag}
          </Link>
        </li>
      ))}
    </ul>
  );
}
