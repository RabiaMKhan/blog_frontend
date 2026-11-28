"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PenSquare } from "lucide-react";
import { useAuth } from "@/app/lib/auth-store";
import { buttonClass } from "./Button";
import UserMenu from "./UserMenu";

const loginClass = buttonClass("ghost", "sm", "py-2");

// After login, come back to the page the user was on. usePathname is URL data, so on dynamic
// routes it must sit behind Suspense or it blocks the prerendered shell.
function LoginLink() {
  const pathname = usePathname();
  const href = pathname === "/" ? "/login" : `/login?next=${encodeURIComponent(pathname)}`;
  return (
    <Link href={href} className={loginClass}>
      Log in
    </Link>
  );
}

export default function Header() {
  const { status, user, canWrite } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-field-border/60 bg-card/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link
          href="/"
          className="text-xl font-light tracking-[0.2em] text-light transition hover:text-light/80"
        >
          BLOG
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3" aria-label="Main">
          {status === "loading" && (
            <span className="h-9 w-24 animate-pulse rounded-md bg-field" aria-label="Loading" />
          )}

          {status === "guest" && (
            <>
              <Suspense
                fallback={
                  <Link href="/login" className={loginClass}>
                    Log in
                  </Link>
                }
              >
                <LoginLink />
              </Suspense>
              <Link href="/register" className={buttonClass("primary", "sm", "py-2")}>
                Sign up
              </Link>
            </>
          )}

          {status === "authenticated" && user && (
            <>
              {canWrite && (
                <Link href="/write" className={buttonClass("primary", "sm", "py-2")}>
                  <PenSquare size={14} aria-hidden />
                  <span className="hidden sm:inline">Write</span>
                </Link>
              )}
              <UserMenu user={user} />
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
