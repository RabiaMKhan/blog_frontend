"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/app/lib/auth-store";
import { getSearchParam, safeRedirectPath } from "@/app/utils/format";

// Login and sign-up pages: a logged-in user goes to ?next= (or home) instead.
// Also does the redirect right after a successful login.
export function useRedirectIfAuthenticated() {
  const status = useAuthStore((s) => s.status);
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.replace(safeRedirectPath(getSearchParam("next")));
    }
  }, [status, router]);
}

// Counts down once a second while above 0, e.g. for "Resend in 0:42"
export function useCountdown(seconds: number, setSeconds: (update: (prev: number) => number) => void) {
  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setTimeout(() => setSeconds((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds, setSeconds]);
}
