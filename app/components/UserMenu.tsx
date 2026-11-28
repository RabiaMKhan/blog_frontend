"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronDown, FileText, LogOut, PenSquare, Settings, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { authApi } from "@/app/lib/api/auth";
import { useAuthStore } from "@/app/lib/auth-store";
import { fullName } from "@/app/utils/format";
import type { User } from "@/app/utils/types";
import Avatar from "./Avatar";

const itemClass =
  "flex w-full cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm text-light/90 transition hover:bg-light/10 hover:text-light";

export default function UserMenu({ user }: { user: User }) {
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearSession = useAuthStore((s) => s.clear);
  const isAdmin = user.role === "admin";

  // close on a click outside or Escape
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleLogout = async () => {
    setLoggingOut(true);
    // even if the request fails, log out on this device
    await authApi.logout().catch(() => undefined);
    clearSession({ byUser: true });
    queryClient.clear();
    setOpen(false);
    setLoggingOut(false);
    toast.success("You're logged out.");
    router.push("/");
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex cursor-pointer items-center gap-1.5 rounded-full p-0.5 pr-2 text-muted transition hover:bg-light/10 hover:text-light"
      >
        <Avatar person={user} />
        <ChevronDown size={14} aria-hidden className={`transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 rounded-xl border border-field-border bg-card p-1.5 shadow-2xl shadow-black/50"
        >
          <div className="border-b border-field-border px-3 py-2.5">
            <p className="truncate text-sm font-medium text-light">{fullName(user)}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
            {isAdmin && (
              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-primary/25 px-2 py-0.5 text-[11px] text-light">
                <ShieldCheck size={12} aria-hidden /> Admin
              </span>
            )}
          </div>

          <div className="py-1" onClick={() => setOpen(false)}>
            {!isAdmin && (
              <>
                <Link role="menuitem" href="/dashboard" className={itemClass}>
                  <FileText size={16} aria-hidden /> My posts
                </Link>
                <Link role="menuitem" href="/write" className={itemClass}>
                  <PenSquare size={16} aria-hidden /> Write a post
                </Link>
              </>
            )}
            <Link role="menuitem" href="/settings" className={itemClass}>
              <Settings size={16} aria-hidden /> Settings
            </Link>
          </div>

          <div className="border-t border-field-border pt-1">
            <button
              role="menuitem"
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className={`${itemClass} disabled:opacity-60`}
            >
              <LogOut size={16} aria-hidden /> {loggingOut ? "Logging out..." : "Log out"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
