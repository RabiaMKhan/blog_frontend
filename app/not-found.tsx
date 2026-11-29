import Link from "next/link";
import { Compass } from "lucide-react";
import Header from "@/app/components/Header";
import { buttonClass } from "@/app/components/Button";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col bg-ink">
      <Header />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="flex max-w-md flex-col items-center rounded-2xl bg-card px-8 py-12 text-center shadow-2xl shadow-black/30">
          <Compass size={40} className="text-muted" aria-hidden />
          <h1 className="mt-4 text-2xl font-medium text-light">Page not found</h1>
          <p className="mt-2 text-sm text-muted">
            This page or post doesn&apos;t exist, or it isn&apos;t published yet.
          </p>
          <Link href="/" className={buttonClass("primary", "md", "mt-6")}>
            Back to all posts
          </Link>
        </div>
      </main>
    </div>
  );
}
