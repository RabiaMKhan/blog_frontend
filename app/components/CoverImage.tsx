import type { CoverImage as CoverValue } from "@/app/utils/types";
import { getCoverUrl } from "@/app/utils/format";

// The post's cover, or a dusk-dunes placeholder in the same colors as the login art
export default function CoverImage({
  cover,
  alt,
  className = "",
}: {
  cover?: CoverValue;
  alt: string;
  className?: string;
}) {
  const url = getCoverUrl(cover);

  if (url) {
    return (
      // Covers are links to any site, so next/image (which needs each host listed) doesn't fit
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      aria-hidden
      className={`relative h-full w-full overflow-hidden bg-linear-to-b from-[#3b2d86] via-[#594ba0] to-[#86819e] ${className}`}
    >
      <svg viewBox="0 0 400 225" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <circle cx="300" cy="70" r="22" fill="#fbfafb" opacity="0.18" />
        <path d="M0 140 C80 118 150 80 230 96 C300 110 350 134 400 140 L400 225 L0 225 Z" fill="#625d73" />
        <path d="M0 182 C100 160 200 166 262 190 C312 210 360 214 400 210 L400 225 L0 225 Z" fill="#2c2638" />
      </svg>
    </div>
  );
}
