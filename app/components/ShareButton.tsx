"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";

// Phones get the native share sheet; desktops copy the link
export default function ShareButton({ title }: { title: string }) {
  const handleShare = async () => {
    const url = window.location.href;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (isTouch && navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // the reader closed the share sheet
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard.");
    } catch {
      toast.error("Couldn't copy the link.");
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-light/70 transition hover:bg-light/5 hover:text-light"
    >
      <Share2 size={17} aria-hidden /> Share
    </button>
  );
}
