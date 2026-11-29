import type { Metadata } from "next";
import RequireAuth from "@/app/components/RequireAuth";
import PostEditor from "@/app/components/editor/PostEditor";

export const metadata: Metadata = { title: "Write a post" };

export default function WritePage() {
  return (
    <RequireAuth writersOnly>
      <h1 className="mb-6 text-2xl font-medium text-light">Write a post</h1>
      <PostEditor />
    </RequireAuth>
  );
}
