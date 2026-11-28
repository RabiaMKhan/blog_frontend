"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, ShieldAlert } from "lucide-react";
import { useAuth, useAuthStore } from "@/app/lib/auth-store";
import { buttonClass } from "./Button";

// Client-side guard: the session lives in the browser (memory + refresh cookie), so the
// server can't check it. The API still checks every request, so this is about UX only.
export default function RequireAuth({
  children,
  writersOnly = false,
}: {
  children: ReactNode;
  // writing, liking and commenting are for "user" accounts, not the admin
  writersOnly?: boolean;
}) {
  const { status, canWrite } = useAuth();
  const loggedOutByUser = useAuthStore((s) => s.loggedOutByUser);
  const router = useRouter();

  useEffect(() => {
    if (status !== "guest") return;
    // they just clicked "Log out" - the menu sends them home, don't bounce them to login
    if (loggedOutByUser) {
      router.replace("/");
      return;
    }
    // read the path here, not with usePathname: that hook would block the prerendered shell
    // of dynamic routes like /posts/[slug]/edit
    router.replace(`/login?next=${encodeURIComponent(window.location.pathname)}`);
  }, [status, loggedOutByUser, router]);

  if (status !== "authenticated") {
    return (
      <div className="flex flex-1 items-center justify-center py-20 text-light/80" aria-live="polite">
        <Loader2 className="mr-2 animate-spin" size={18} aria-hidden />
        {status === "guest" ? "Redirecting to log in..." : "Loading..."}
      </div>
    );
  }

  if (writersOnly && !canWrite) {
    return (
      <div className="flex flex-1 items-center justify-center py-10">
        <div className="flex max-w-md flex-col items-center rounded-2xl bg-card px-8 py-12 text-center">
          <ShieldAlert size={40} className="text-muted" aria-hidden />
          <h1 className="mt-4 text-2xl font-medium text-light">Not available for admins</h1>
          <p className="mt-2 text-sm text-muted">
            The admin account manages the app. Writing posts is for user accounts.
          </p>
          <Link href="/" className={buttonClass("primary", "md", "mt-6")}>
            Back to all posts
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
