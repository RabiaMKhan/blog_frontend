import Link from "next/link";
import Header from "@/app/components/Header";

export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 sm:py-10">{children}</main>
      <footer className="border-t border-field-border/60 bg-card/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-light/60 sm:flex-row">
          <span className="tracking-[0.2em] text-light/80">BLOG</span>
          <span>Sharing stories, inspiring minds.</span>
          <Link href="/" className="transition hover:text-light">
            All posts
          </Link>
        </div>
      </footer>
    </>
  );
}
