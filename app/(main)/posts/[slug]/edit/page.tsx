import { Suspense } from "react";
import type { Metadata } from "next";
import RequireAuth from "@/app/components/RequireAuth";
import EditPost from "./EditPost";

export const metadata: Metadata = { title: "Edit post" };

export default function EditPostPage({ params }: PageProps<"/posts/[slug]/edit">) {
  return (
    <RequireAuth writersOnly>
      <h1 className="mb-6 text-2xl font-medium text-light">Edit post</h1>
      <Suspense>
        {params.then(({ slug }) => (
          <EditPost slug={slug} />
        ))}
      </Suspense>
    </RequireAuth>
  );
}
