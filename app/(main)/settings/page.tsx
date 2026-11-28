import type { Metadata } from "next";
import RequireAuth from "@/app/components/RequireAuth";
import Settings from "./Settings";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <RequireAuth>
      <Settings />
    </RequireAuth>
  );
}
