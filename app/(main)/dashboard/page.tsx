import type { Metadata } from "next";
import RequireAuth from "@/app/components/RequireAuth";
import MyPosts from "./MyPosts";

export const metadata: Metadata = { title: "My posts" };

export default function DashboardPage() {
  return (
    <RequireAuth writersOnly>
      <MyPosts />
    </RequireAuth>
  );
}
