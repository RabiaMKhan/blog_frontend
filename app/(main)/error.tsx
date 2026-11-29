"use client";

import { CloudOff } from "lucide-react";
import Button from "@/app/components/Button";

// Shown when a server render fails, e.g. the API is down
export default function MainError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex flex-1 items-center justify-center py-10">
      <div className="flex max-w-md flex-col items-center rounded-2xl bg-card px-8 py-12 text-center">
        <CloudOff size={40} className="text-muted" aria-hidden />
        <h1 className="mt-4 text-2xl font-medium text-light">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted">
          We couldn&apos;t load this page. The server may be busy. Please try again in a moment.
        </p>
        <Button className="mt-6" onClick={reset}>
          Try again
        </Button>
      </div>
    </div>
  );
}
