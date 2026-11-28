import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Pagination as PaginationData } from "@/app/utils/types";

const linkClass =
  "inline-flex items-center gap-1 rounded-md border border-field-border bg-card px-3 py-2 text-sm text-light transition hover:bg-field";
const disabledClass =
  "inline-flex items-center gap-1 rounded-md border border-field-border/50 px-3 py-2 text-sm text-light/40";

// Link-based, so it works without JavaScript and each page has its own URL
export default function Pagination({
  pagination,
  hrefFor,
}: {
  pagination: PaginationData;
  hrefFor: (page: number) => string;
}) {
  const { page, totalPages } = pagination;
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-3">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={linkClass} rel="prev">
          <ChevronLeft size={16} aria-hidden /> Newer
        </Link>
      ) : (
        <span className={disabledClass} aria-disabled>
          <ChevronLeft size={16} aria-hidden /> Newer
        </span>
      )}

      <span className="text-sm text-light/80">
        Page {page} of {totalPages}
      </span>

      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} className={linkClass} rel="next">
          Older <ChevronRight size={16} aria-hidden />
        </Link>
      ) : (
        <span className={disabledClass} aria-disabled>
          Older <ChevronRight size={16} aria-hidden />
        </span>
      )}
    </nav>
  );
}
