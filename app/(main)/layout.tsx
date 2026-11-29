import Link from "next/link";
import Header from "@/app/components/Header";

export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    // a deep background for reading; the auth pages keep the lighter page color
    <div className="flex flex-1 flex-col bg-ink">
      <Header />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 sm:py-10">{children}</main>
      <footer className="border-t border-light/5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-xs text-light/50 sm:flex-row">
          <Link href="/" className="text-sm font-light tracking-[0.2em] text-light/80 hover:text-light">
            BLOG
          </Link>
          <span>Sharing stories, inspiring minds.</span>
          <nav className="flex gap-4" aria-label="Footer">
            <Link href="/" className="transition hover:text-light">
              Stories
            </Link>
            <Link href="/write" className="transition hover:text-light">
              Write
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
